import logging
logger = logging.getLogger(__name__)
from rest_framework import viewsets, status, generics
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from django.contrib.auth.models import User
from .models import Product, Manufacturer, RepairRequest, CustomerProfile, Order
from .serializers import ProductSerializer, RepairRequestSerializer, RegisterSerializer
from django.core.mail import send_mail
from django.template.loader import render_to_string
from .sms_service import send_verification_code, verify_code



class ProductViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Product.objects.filter(is_active=True).select_related('manufacturer')
    serializer_class = ProductSerializer


@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response({'message': 'Пользователь создан'}, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def profile(request):
    user = request.user
    try:
        cp = user.customerprofile
        profile_data = {
            'status': cp.status,
            'phone': cp.phone,
            'discount': user.discountcard.discount_percent if hasattr(user, 'discountcard') else 0,
        }
    except CustomerProfile.DoesNotExist:
        profile_data = {'status': 'regular', 'phone': '', 'discount': 0}

    repairs = RepairRequest.objects.filter(user=user).order_by('-created_at')[:10]

    return Response({
        'id': user.id,
        'username': user.username,
        'email': user.email,
        'first_name': user.first_name,
        'last_name': user.last_name,
        'profile': profile_data,
        'repairs': RepairRequestSerializer(repairs, many=True).data,
    })

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_repair(request):
    data = request.data.copy()
    serializer = RepairRequestSerializer(data=data)
    if serializer.is_valid():
        serializer.save(user=request.user)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    
    from .ons_service import send_repair_to_1c
    send_repair_to_1c(serializer.instance)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_order(request):
    from .models import Order, OrderItem, Product
    items_data = request.data.get('items', [])
    if not items_data:
        return Response({'error': 'Корзина пуста'}, status=status.HTTP_400_BAD_REQUEST)

    order = Order.objects.create(
        user=request.user,
        payment_type=request.data.get('payment_type', 'card'),
        total_price=sum(
            float(i['price']) * int(i['quantity']) for i in items_data
        )
    )
    order.total_with_discount = order.total_price
    order.save()

    for item in items_data:
        try:
            product = Product.objects.get(id=item['product'])
            OrderItem.objects.create(
                order=order,
                product=product,
                quantity=item['quantity'],
                price=item['price'],
            )
        except Product.DoesNotExist:
            pass
    
    # Отправляем в 1С
    from .ons_service import send_order_to_1c
    send_order_to_1c(order)

    return Response({'id': order.id, 'message': 'Заказ создан'}, status=status.HTTP_201_CREATED)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def my_orders(request):
    orders = Order.objects.filter(user=request.user).order_by('-created_at')[:20]
    data = []
    for order in orders:
        items = []
        for item in order.items.all():
            items.append({
                'name': item.product.name,
                'quantity': item.quantity,
                'price': str(item.price),
            })
        data.append({
            'id': order.id,
            'created_at': order.created_at.strftime('%d.%m.%Y'),
            'status': order.status,
            'status_display': order.get_status_display(),
            'payment_type': order.get_payment_type_display(),
            'total_price': str(order.total_price),
            'items': items,
        })
    return Response(data)

@api_view(['POST'])
def receive_invoice(request):
    """
    Эндпоинт для получения счёта от 1С.
    1С вызывает его когда мастер указывает стоимость ремонта.
    """
    repair_id = request.data.get('repair_id')
    cost = request.data.get('cost')
    secret = request.data.get('secret')

    if secret != '1c-secret-key-2025':
        return Response({'error': 'Нет доступа'}, status=status.HTTP_403_FORBIDDEN)

    try:
        repair = RepairRequest.objects.get(id=repair_id)
        repair.repair_cost = cost
        repair.invoice_sent = True
        repair.save()
        return Response({'success': True})
    except RepairRequest.DoesNotExist:
        return Response({'error': 'Заявка не найдена'}, status=status.HTTP_404_NOT_FOUND)
    


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def send_invoice_email(request):
    repair_id = request.data.get('repair_id')
    try:
        repair = RepairRequest.objects.get(id=repair_id, user=request.user)
        if not repair.invoice_sent or not repair.repair_cost:
            return Response({'error': 'Счёт не выставлен'}, status=400)

        email = request.user.email
        if not email:
            return Response({'error': 'Email не указан'}, status=400)

        message = f"""
Здравствуйте, {request.user.first_name or request.user.username}!

Счёт на оплату ремонта устройства: {repair.device_name or 'Устройство'}
Описание: {repair.description}
Стоимость ремонта: {repair.repair_cost} ₸
Статус: {repair.get_status_display()}

Для оплаты обратитесь в магазин или свяжитесь с нами.

С уважением,
PhoneShop
        """

        send_mail(
            subject=f'PhoneShop — Счёт на ремонт #{repair.id}',
            message=message,
            from_email=None,
            recipient_list=[email],
        )
        return Response({'success': True, 'email': email})

    except RepairRequest.DoesNotExist:
        return Response({'error': 'Заявка не найдена'}, status=404)
    except Exception as e:
        return Response({'error': str(e)}, status=500)
    
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def pay_invoice(request):
    repair_id = request.data.get('repair_id')
    try:
        repair = RepairRequest.objects.get(id=repair_id, user=request.user)
        if not repair.invoice_sent or not repair.repair_cost:
            return Response({'error': 'Счёт не выставлен'}, status=400)
        if repair.is_paid:
            return Response({'error': 'Уже оплачено'}, status=400)

        # Имитация оплаты — в реальности здесь был бы запрос к платёжной системе
        import time
        time.sleep(1)  # имитируем задержку обработки

        repair.is_paid = True
        repair.save()

        return Response({
            'success': True,
            'message': 'Оплата прошла успешно',
            'amount': str(repair.repair_cost),
        })
    except RepairRequest.DoesNotExist:
        return Response({'error': 'Заявка не найдена'}, status=404)
    
@api_view(['POST'])
@permission_classes([AllowAny])
def send_sms_code(request):
    phone = request.data.get('phone', '').strip()
    if not phone:
        return Response({'error': 'Укажите телефон'}, status=400)

    if CustomerProfile.objects.filter(phone=phone).exists():
        return Response({'error': 'Этот телефон уже зарегистрирован'}, status=400)

    try:
        code = send_verification_code(phone)
        return Response({
            'success': True,
            'message': 'Код отправлен',
            'dev_code': code  # убрать в продакшне
        })
    except Exception as e:
        logger.error(f'Ошибка send_sms_code: {e}')
        return Response({'error': 'Ошибка сервера'}, status=500)

@api_view(['POST'])
@permission_classes([AllowAny])
def verify_sms_code(request):
    phone = request.data.get('phone', '').strip()
    code = request.data.get('code', '').strip()

    if verify_code(phone, code):
        return Response({'success': True, 'verified': True})
    return Response({'error': 'Неверный или истёкший код'}, status=400)