from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="docs"),
    path("api/auth/token/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("api/auth/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("api/accounts/", include("apps.accounts.urls")),
    path("api/institutions/", include("apps.institutions.urls")),
    path("api/catalog/", include("apps.catalog.urls")),
    path("api/ai/", include("apps.ai_engine.urls")),
    path("api/documents/", include("apps.documents.urls")),
    path("api/provenance/", include("apps.provenance.urls")),
    path("api/conservation/", include("apps.conservation.urls")),
    path("api/exhibitions/", include("apps.exhibitions.urls")),
    path("api/research/", include("apps.research.urls")),
    path("api/analytics/", include("apps.analytics.urls")),
    path("api/audit/", include("apps.audit.urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
