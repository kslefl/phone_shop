from django.contrib import admin
from .models import (Product, Manufacturer, Warehouse,
                     Stock, Order, OrderItem,
                     RepairRequest, DiscountCard, CustomerProfile)

@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ['name', 'product_type', 'manufacturer', 'sale_price', 'is_active']
    list_filter = ['product_type', 'manufacturer', 'is_active']
    search_fields = ['name', 'article']

@admin.register(Manufacturer)
class ManufacturerAdmin(admin.ModelAdmin):
    list_display = ['name', 'country']

@admin.register(Warehouse)
class WarehouseAdmin(admin.ModelAdmin):
    list_display = ['name', 'address']

@admin.register(Stock)
class StockAdmin(admin.ModelAdmin):
    list_display = ['product', 'warehouse', 'quantity', 'imei']

@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ['pk', 'user', 'status', 'payment_type', 'total_with_discount', 'created_at']
    list_filter = ['status', 'payment_type']

@admin.register(OrderItem)
class OrderItemAdmin(admin.ModelAdmin):
    list_display = ['order', 'product', 'quantity', 'price']

@admin.register(RepairRequest)
class RepairRequestAdmin(admin.ModelAdmin):
    list_display = ['pk', 'user', 'device_name', 'status', 'repair_cost', 'invoice_sent', 'created_at']
    list_filter = ['status', 'invoice_sent']
    list_editable = ['status', 'repair_cost', 'invoice_sent']
    search_fields = ['user__username', 'device_name', 'description']

@admin.register(DiscountCard)
class DiscountCardAdmin(admin.ModelAdmin):
    list_display = ['user', 'discount_percent', 'is_active']

@admin.register(CustomerProfile)
class CustomerProfileAdmin(admin.ModelAdmin):
    list_display = ['user', 'phone', 'status']