"""Optional email notifications to admin on inquiries, appointments, and orders."""
import logging
import threading

from django.conf import settings
from django.core.mail import send_mail

logger = logging.getLogger("store")


def _send_async(subject: str, message: str, recipients: list[str]):
    def _worker():
        try:
            send_mail(
                subject=subject,
                message=message,
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=recipients,
                fail_silently=False,
            )
            logger.info("Notification email sent: %s -> %s", subject, recipients)
        except Exception as exc:
            logger.warning("Notification email failed (%s): %s", subject, exc)

    threading.Thread(target=_worker, daemon=True).start()


def notify_admin_new_inquiry(inquiry) -> None:
    recipient = settings.ADMIN_NOTIFICATION_EMAIL
    if not recipient:
        return
    product_line = f"\nProduct: {inquiry.product.name}" if inquiry.product else ""
    subject = f"[New Inquiry] {inquiry.get_inquiry_type_display()} — {inquiry.full_name}"
    body = (
        f"A new customer inquiry was received.\n\n"
        f"Name: {inquiry.full_name}\n"
        f"Email: {inquiry.email}\n"
        f"Phone: {inquiry.phone}\n"
        f"Type: {inquiry.get_inquiry_type_display()}\n"
        f"Preferred Contact: {inquiry.get_preferred_contact_display()}{product_line}\n\n"
        f"Message:\n{inquiry.message}\n\n"
        f"View & manage in your Admin Dashboard: /admin/inquiries"
    )
    _send_async(subject, body, [recipient])


def notify_admin_new_appointment(appointment) -> None:
    recipient = settings.ADMIN_NOTIFICATION_EMAIL
    if not recipient:
        return
    subject = f"[New Appointment] {appointment.full_name} — {appointment.preferred_date}"
    body = (
        f"A new private consultation request was submitted.\n\n"
        f"Name: {appointment.title} {appointment.full_name}\n"
        f"Email: {appointment.email}\n"
        f"Phone: {appointment.phone}\n"
        f"Category: {appointment.category}\n"
        f"Collection: {appointment.collection}\n"
        f"Store: {appointment.store.name if appointment.store else 'Online / Virtual'}\n"
        f"Preferred Time: {appointment.preferred_date} ({appointment.preferred_slot})\n\n"
        f"Message:\n{appointment.message}\n\n"
        f"Manage in your Admin Dashboard: /admin/appointments"
    )
    _send_async(subject, body, [recipient])


def notify_admin_new_order(order) -> None:
    recipient = settings.ADMIN_NOTIFICATION_EMAIL
    if not recipient:
        return
    subject = f"[New Order] {order.order_number} — ₹{order.total_amount:,.0f}"
    body = (
        f"A new order request has been placed.\n\n"
        f"Order Number: {order.order_number}\n"
        f"Customer: {order.customer_name} ({order.customer_email}, {order.customer_phone})\n"
        f"Total Amount: ₹{order.total_amount:,.0f}\n"
        f"Payment Mode: {order.get_payment_mode_display()}\n"
        f"Shipping City: {order.city}, {order.state} - {order.postal_code}\n\n"
        f"Manage in your Admin Dashboard: /admin/orders"
    )
    _send_async(subject, body, [recipient])
