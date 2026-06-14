from django.db import models
from django.contrib.auth.models import User
import random
import string
from django.utils import timezone


class Manufacturer(models.Model):
    name = models.CharField(max_length=100)
    country = models.CharField(max_length=100, blank=True)

    class Meta:
        verbose_name = 'Производитель'
        verbose_name_plural = 'Производители'

    def __str__(self):
        return self.name


class Product(models.Model):
    PHONE = 'phone'
    ACCESSORY = 'accessory'
    TYPE_CHOICES = [(PHONE, 'Телефон'), (ACCESSORY, 'Аксессуар')]

    article = models.CharField(max_length=50, unique=True)
    name = models.CharField(max_length=255)
    product_type = models.CharField(max_length=20, choices=TYPE_CHOICES)
    manufacturer = models.ForeignKey(Manufacturer, on_delete=models.SET_NULL, null=True)
    purchase_price = models.DecimalField(max_digits=10, decimal_places=2)
    sale_price = models.DecimalField(max_digits=10, decimal_places=2)
    warranty_months = models.IntegerField(default=12)
    image = models.ImageField(upload_to='products/', blank=True, null=True)
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        verbose_name = 'Товар'
        verbose_name_plural = 'Товары'

    def __str__(self):
        return self.name


class Warehouse(models.Model):
    name = models.CharField(max_length=100)
    address = models.CharField(max_length=255, blank=True)

    class Meta:
        verbose_name = 'Склад'
        verbose_name_plural = 'Склады'

    def __str__(self):
        return self.name


class Stock(models.Model):
    warehouse = models.ForeignKey(Warehouse, on_delete=models.CASCADE)
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    imei = models.CharField(max_length=20, blank=True)
    quantity = models.IntegerField(default=0)

    class Meta:
        verbose_name = 'Остаток'
        verbose_name_plural = 'Остатки'


class DiscountCard(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    discount_percent = models.IntegerField(default=0)
    issue_date = models.DateField(auto_now_add=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        verbose_name = 'Скидочная карта'
        verbose_name_plural = 'Скидочные карты'


class CustomerProfile(models.Model):
    ANONYMOUS = 'anonymous'
    REGULAR = 'regular'
    LOYAL = 'loyal'
    VIP = 'vip'
    STATUS_CHOICES = [
        (ANONYMOUS, 'Аноним'),
        (REGULAR, 'Обычный'),
        (LOYAL, 'Постоянный'),
        (VIP, 'VIP'),
    ]

    user = models.OneToOneField(User, on_delete=models.CASCADE)
    phone = models.CharField(max_length=20, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=REGULAR)
    comment = models.TextField(blank=True)
    registered_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Профиль клиента'
        verbose_name_plural = 'Профили клиентов'

    def __str__(self):
        return self.user.get_full_name() or self.user.username


class Order(models.Model):
    CASH = 'cash'
    CARD = 'card'
    PAYMENT_CHOICES = [(CASH, 'Наличные'), (CARD, 'Карта')]

    NEW = 'new'
    CONFIRMED = 'confirmed'
    DELIVERED = 'delivered'
    CANCELLED = 'cancelled'
    STATUS_CHOICES = [
        (NEW, 'Новый'),
        (CONFIRMED, 'Подтверждён'),
        (DELIVERED, 'Выдан'),
        (CANCELLED, 'Отменён'),
    ]

    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    warehouse = models.ForeignKey(Warehouse, on_delete=models.SET_NULL, null=True)
    payment_type = models.CharField(max_length=10, choices=PAYMENT_CHOICES)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=NEW)
    discount = models.IntegerField(default=0)
    total_price = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    total_with_discount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    comment = models.TextField(blank=True)

    class Meta:
        verbose_name = 'Заказ'
        verbose_name_plural = 'Заказы'

    def __str__(self):
        return f'Заказ #{self.pk}'


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    imei = models.CharField(max_length=20, blank=True)
    quantity = models.IntegerField(default=1)
    price = models.DecimalField(max_digits=10, decimal_places=2)

    class Meta:
        verbose_name = 'Позиция заказа'
        verbose_name_plural = 'Позиции заказа'


class RepairRequest(models.Model):
    RECEIVED = 'received'
    IN_REPAIR = 'in_repair'
    READY = 'ready'
    ISSUED = 'issued'
    STATUS_CHOICES = [
        (RECEIVED, 'Принят'),
        (IN_REPAIR, 'В ремонте'),
        (READY, 'Готов'),
        (ISSUED, 'Выдан клиенту'),
    ]

    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    product = models.ForeignKey(Product, on_delete=models.SET_NULL, null=True)
    imei = models.CharField(max_length=20, blank=True)
    device_name = models.CharField('Название устройства', max_length=255, blank=True)
    description = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=RECEIVED)
    created_at = models.DateTimeField(auto_now_add=True)
    comment = models.TextField(blank=True)

    repair_cost = models.DecimalField('Стоимость ремонта', max_digits=10,
                                   decimal_places=2, null=True, blank=True)
    invoice_sent = models.BooleanField('Счёт выставлен', default=False)

    is_paid = models.BooleanField('Оплачено', default=False)

    class Meta:
        verbose_name = 'Заявка на ремонт'
        verbose_name_plural = 'Заявки на ремонт'

    def __str__(self):
        return f'Ремонт #{self.pk}'
    
    
    
class PhoneVerification(models.Model):
    phone = models.CharField('Телефон', max_length=20)
    code = models.CharField('Код', max_length=6)
    created_at = models.DateTimeField('Создан', auto_now_add=True)
    is_used = models.BooleanField('Использован', default=False)

    class Meta:
        verbose_name = 'Код подтверждения'
        verbose_name_plural = 'Коды подтверждения'

    @staticmethod
    def generate_code():
        return ''.join(random.choices(string.digits, k=6))

    def is_valid(self):
        # Код действителен 10 минут
        return (
            not self.is_used and
            (timezone.now() - self.created_at).seconds < 600
        )
