from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register('products', views.ProductViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('register/', views.register),
    path('profile/', views.profile),
    path('repair/', views.create_repair),
    path('orders/', views.create_order),
    path('orders/my/', views.my_orders),
    path('repair/invoice/', views.receive_invoice),
    path('repair/send-invoice/', views.send_invoice_email),
    path('repair/pay/', views.pay_invoice),
    path('sms/send/', views.send_sms_code),
    path('sms/verify/', views.verify_sms_code),
    
]

