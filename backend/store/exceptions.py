"""Unified DRF exception handler returning clean, consistent JSON errors."""
import logging

from django.core.exceptions import ValidationError as DjangoValidationError
from django.db import IntegrityError
from django.http import Http404
from rest_framework import status
from rest_framework.exceptions import (
    APIException,
    AuthenticationFailed,
    NotAuthenticated,
    PermissionDenied,
    Throttled,
    ValidationError,
)
from rest_framework.response import Response
from rest_framework.views import exception_handler

logger = logging.getLogger("store")


def _extract_first_message(detail) -> str:
    if isinstance(detail, str):
        return detail
    if isinstance(detail, list) and detail:
        return _extract_first_message(detail[0])
    if isinstance(detail, dict):
        for key, value in detail.items():
            msg = _extract_first_message(value)
            if key in {"detail", "non_field_errors"}:
                return msg
            return f"{key.replace('_', ' ').title()}: {msg}"
    return "Invalid request."


def custom_exception_handler(exc, context):
    if isinstance(exc, DjangoValidationError):
        exc = ValidationError(exc.message_dict if hasattr(exc, "message_dict") else exc.messages)

    response = exception_handler(exc, context)

    if response is not None:
        code = "api_error"
        if isinstance(exc, ValidationError):
            code = "validation_error"
        elif isinstance(exc, (NotAuthenticated, AuthenticationFailed)):
            code = "auth_error"
        elif isinstance(exc, PermissionDenied):
            code = "permission_denied"
        elif isinstance(exc, Http404):
            code = "not_found"
        elif isinstance(exc, Throttled):
            code = "rate_limited"
        elif isinstance(exc, APIException):
            code = getattr(exc, "default_code", "api_error")

        payload = {
            "error": _extract_first_message(response.data),
            "code": code,
            "details": response.data if isinstance(response.data, dict) else {"message": response.data},
        }
        response.data = payload
        return response

    if isinstance(exc, IntegrityError):
        logger.warning("Database integrity error: %s", exc)
        return Response(
            {
                "error": "A record with these details already exists or violates a data constraint.",
                "code": "integrity_error",
                "details": {},
            },
            status=status.HTTP_409_CONFLICT,
        )

    logger.exception("Unhandled API exception in %s", context.get("view"))
    return Response(
        {
            "error": "Something went wrong on our side. Please try again in a moment.",
            "code": "server_error",
            "details": {},
        },
        status=status.HTTP_500_INTERNAL_SERVER_ERROR,
    )
