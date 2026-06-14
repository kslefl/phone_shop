import requests
from django.conf import settings
import logging

logger = logging.getLogger(__name__)

SMS_RU_API_ID = getattr(settings, 'SMS_RU_API_ID', '')


def send_sms(phone, message, test=True):
    """
    Отправка SMS через SMS.ru
    test=True — тестовый режим (SMS не отправляется реально)
    """
    if not SMS_RU_API_ID:
        logger.warning('SMS_RU_API_ID не настроен')
        return False

    # Форматируем телефон — убираем всё кроме цифр
    phone_clean = ''.join(filter(str.isdigit, phone))
    if phone_clean.startswith('8'):
        phone_clean = '7' + phone_clean[1:]

    try:
        response = requests.get(
            'https://sms.ru/sms/send',
            params={
                'api_id': SMS_RU_API_ID,
                'to': phone_clean,
                'msg': message,
                'json': 1,
                'test': 1 if test else 0,
            },
            timeout=10
        )
        data = response.json()
        logger.info(f'SMS ответ: {data}')

        if data.get('status') == 'OK':
            return True
        else:
            logger.error(f'Ошибка SMS: {data}')
            return False

    except Exception as e:
        logger.error(f'Ошибка отправки SMS: {e}')
        return False


def send_verification_code(phone):
    """
    Генерирует и отправляет код подтверждения
    """
    from .models import PhoneVerification

    # Удаляем старые неиспользованные коды для этого телефона
    PhoneVerification.objects.filter(phone=phone, is_used=False).delete()

    code = PhoneVerification.generate_code()
    print(f'DEBUG: сгенерирован код {code} для {phone}')
    PhoneVerification.objects.create(phone=phone, code=code)
    print(f'DEBUG: код сохранён в БД')

    message = f'PhoneShop: ваш код подтверждения {code}. Действует 10 минут.'
    try:
        send_sms(phone, message, test=True)
    except Exception:
        pass
    return code


def verify_code(phone, code):
    """
    Проверяет код подтверждения
    """
    from .models import PhoneVerification

    try:
        verification = PhoneVerification.objects.filter(
            phone=phone,
            code=code,
            is_used=False
        ).latest('created_at')

        if verification.is_valid():
            verification.is_used = True
            verification.save()
            return True
    except PhoneVerification.DoesNotExist:
        pass
    return False