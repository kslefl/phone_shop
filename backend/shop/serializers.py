from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Product, Manufacturer, RepairRequest
from .models import Product, Manufacturer, RepairRequest, CustomerProfile


class ManufacturerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Manufacturer
        fields = ['id', 'name', 'country']


class ProductSerializer(serializers.ModelSerializer):
    manufacturer = ManufacturerSerializer(read_only=True)

    class Meta:
        model = Product
        fields = ['id', 'article', 'name', 'product_type', 'manufacturer',
                  'sale_price', 'warranty_months', 'image', 'description', 'is_active']


class RepairRequestSerializer(serializers.ModelSerializer):
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    product_name = serializers.SerializerMethodField()

    class Meta:
        model = RepairRequest
        fields = ['id', 'device_name', 'imei', 'description', 'status', 'status_display',
          'product_name', 'created_at', 'comment', 'repair_cost', 'invoice_sent', 'is_paid']
        read_only_fields = ['status', 'comment', 'created_at', 'repair_cost', 'invoice_sent', 'is_paid']

    def get_product_name(self, obj):
        return obj.product.name if obj.product else None


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)
    phone = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = User
        fields = ['username', 'email', 'first_name', 'last_name', 'password', 'phone']

    def validate_username(self, value):
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError('Этот логин уже занят')
        return value

    def validate_email(self, value):
        if value and User.objects.filter(email=value).exists():
            raise serializers.ValidationError('Этот email уже зарегистрирован')
        return value

    def validate_phone(self, value):
        if value and CustomerProfile.objects.filter(phone=value).exists():
            raise serializers.ValidationError('Этот телефон уже зарегистрирован')
        return value

    def create(self, validated_data):
        phone = validated_data.pop('phone', '')
        user = User.objects.create_user(**validated_data)
        CustomerProfile.objects.create(user=user, phone=phone)
        return user