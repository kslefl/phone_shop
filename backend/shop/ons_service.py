import requests
from django.conf import settings
import logging

logger = logging.getLogger(__name__)

ONS_URL = getattr(settings, 'ONS_API_URL', None)
ONS_USER = getattr(settings, 'ONS_API_USER', 'admin')
ONS_PASS = getattr(settings, 'ONS_API_PASS', '')


def _get_auth():
    return (ONS_USER, ONS_PASS)


def sync_products_from_1c():
    """
    Синхронизация товаров из 1С в базу сайта.
    Если 1С недоступна — логируем и продолжаем работу.
    """
    if not ONS_URL:
        logger.warning("1С URL не настроен, синхронизация пропущена")
        return False

    try:
        response = requests.get(
            f"{ONS_URL}/товары",
            auth=_get_auth(),
            timeout=5
        )
        if response.status_code == 200:
            products_data = response.json()
            _update_products(products_data)
            logger.info(f"Синхронизировано {len(products_data)} товаров из 1С")
            return True
    except requests.exceptions.ConnectionError:
        logger.warning("1С недоступна, используем данные из локальной БД")
    except Exception as e:
        logger.error(f"Ошибка синхронизации с 1С: {e}")
    return False


def _update_products(products_data):
    from .models import Product, Manufacturer
    for item in products_data:
        manufacturer = None
        if item.get('manufacturer'):
            manufacturer, _ = Manufacturer.objects.get_or_create(
                name=item['manufacturer']['name'],
                defaults={'country': ''}
            )
        Product.objects.update_or_create(
            article=item.get('article', item['id']),
            defaults={
                'name': item['name'],
                'product_type': item.get('product_type', 'phone'),
                'manufacturer': manufacturer,
                'sale_price': item.get('sale_price', 0),
                'purchase_price': item.get('purchase_price', 0),
                'warranty_months': item.get('warranty_months', 12),
                'is_active': True,
            }
        )


def send_order_to_1c(order):
    """
    Отправка заказа в 1С после оформления на сайте.
    """
    if not ONS_URL:
        logger.warning("1С URL не настроен, заказ сохранён только в БД сайта")
        return None

    try:
        items = []
        for item in order.items.all():
            items.append({
                'product_1c_id': str(item.product.id),
                'quantity': item.quantity,
                'price': str(item.price),
            })

        data = {
            'payment_type': order.payment_type,
            'phone': order.user.customerprofile.phone if hasattr(
                order.user, 'customerprofile') else '',
            'items': items,
        }

        response = requests.post(
            f"{ONS_URL}/заказы",
            json=data,
            auth=_get_auth(),
            timeout=5
        )
        if response.status_code == 200:
            result = response.json()
            if result.get('success'):
                logger.info(f"Заказ #{order.id} передан в 1С, ID: {result.get('id_1c')}")
                return result.get('id_1c')
    except requests.exceptions.ConnectionError:
        logger.warning(f"1С недоступна, заказ #{order.id} сохранён только в БД")
    except Exception as e:
        logger.error(f"Ошибка отправки заказа в 1С: {e}")
    return None


def send_repair_to_1c(repair):
    """
    Отправка заявки на ремонт в 1С.
    """
    if not ONS_URL:
        logger.warning("1С URL не настроен, заявка сохранена только в БД сайта")
        return None

    try:
        data = {
            'description': repair.description,
            'imei': repair.imei,
            'device_name': repair.device_name,
            'phone': repair.user.customerprofile.phone if hasattr(
                repair.user, 'customerprofile') else '',
        }

        response = requests.post(
            f"{ONS_URL}/ремонт",
            json=data,
            auth=_get_auth(),
            timeout=5
        )
        if response.status_code == 200:
            result = response.json()
            if result.get('success'):
                logger.info(f"Заявка #{repair.id} передана в 1С")
                return result.get('id_1c')
    except requests.exceptions.ConnectionError:
        logger.warning(f"1С недоступна, заявка #{repair.id} сохранена только в БД")
    except Exception as e:
        logger.error(f"Ошибка отправки заявки в 1С: {e}")
    return None