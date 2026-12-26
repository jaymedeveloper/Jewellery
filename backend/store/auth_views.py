from django.contrib.auth import authenticate, get_user_model
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from .serializers import RegisterSerializer, UserSerializer

User = get_user_model()


def _tokens_for_user(user):
    refresh = RefreshToken.for_user(user)
    return {
        "access": str(refresh.access_token),
        "refresh": str(refresh),
        "user": UserSerializer(user).data,
    }


class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "auth"

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response(_tokens_for_user(user), status=status.HTTP_201_CREATED)


class LoginView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "auth"

    def post(self, request):
        email = (request.data.get("email") or request.data.get("username") or "").strip().lower()
        password = request.data.get("password") or ""
        if not email or not password:
            return Response(
                {"error": "Email and password are required.", "code": "validation_error"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user_obj = User.objects.filter(email__iexact=email).first() or User.objects.filter(username__iexact=email).first()
        username = user_obj.username if user_obj else email
        user = authenticate(request, username=username, password=password)

        if not user or not user.is_active:
            return Response(
                {"error": "Invalid email or password.", "code": "auth_error"},
                status=status.HTTP_401_UNAUTHORIZED,
            )
        return Response(_tokens_for_user(user), status=status.HTTP_200_OK)


class MeView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)

    def patch(self, request):
        user = request.user
        for field in ("first_name", "last_name"):
            if field in request.data:
                setattr(user, field, str(request.data[field]).strip()[:80])
        user.save(update_fields=["first_name", "last_name"])
        return Response(UserSerializer(user).data)
