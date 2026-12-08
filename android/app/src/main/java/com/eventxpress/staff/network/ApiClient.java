package com.eventxpress.staff.network;

import android.content.Context;
import android.content.SharedPreferences;
import com.eventxpress.staff.BuildConfig;
import com.eventxpress.staff.network.ApiModels.AuthResponse;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.logging.HttpLoggingInterceptor;
import retrofit2.Retrofit;
import retrofit2.converter.gson.GsonConverterFactory;

public final class ApiClient {

    private static final String PREFS_NAME = "eventxpress_staff_prefs";
    private static final String KEY_TOKEN = "jwt_token";
    private static final String KEY_STAFF_NAME = "staff_name";
    private static final String KEY_STAFF_ROLE = "staff_role";
    private static final String KEY_USER_EMAIL = "user_email";
    private static final String KEY_USER_ID = "user_id";

    private ApiClient() {}

    public static void saveSession(Context context, AuthResponse auth) {
        String name = auth.fullName != null ? auth.fullName : (auth.user != null ? auth.user.fullName : "Attendee");
        String role = auth.role != null ? auth.role : (auth.user != null ? auth.user.role : "ATTENDEE");
        String email = auth.email != null ? auth.email : (auth.user != null ? auth.user.email : "");
        long id = auth.userId > 0 ? auth.userId : (auth.user != null ? auth.user.id : 0L);

        prefs(context).edit()
                .putString(KEY_TOKEN, auth.token)
                .putString(KEY_STAFF_NAME, name)
                .putString(KEY_STAFF_ROLE, role)
                .putString(KEY_USER_EMAIL, email)
                .putLong(KEY_USER_ID, id)
                .apply();
    }

    public static String getToken(Context context) {
        return prefs(context).getString(KEY_TOKEN, null);
    }

    public static String getStaffName(Context context) {
        String name = prefs(context).getString(KEY_STAFF_NAME, "EventXpress User");
        return name != null ? name : "EventXpress User";
    }

    public static String getRole(Context context) {
        String role = prefs(context).getString(KEY_STAFF_ROLE, "ATTENDEE");
        return role != null ? role : "ATTENDEE";
    }

    public static String getEmail(Context context) {
        return prefs(context).getString(KEY_USER_EMAIL, "");
    }

    public static boolean isStaff(Context context) {
        String role = getRole(context);
        return "ADMIN".equalsIgnoreCase(role) || "ORGANIZER".equalsIgnoreCase(role);
    }

    public static void clearSession(Context context) {
        prefs(context).edit().clear().apply();
    }

    public static EventXpressApi create(Context context) {
        HttpLoggingInterceptor logger = new HttpLoggingInterceptor();
        logger.setLevel(HttpLoggingInterceptor.Level.BASIC);

        OkHttpClient client = new OkHttpClient.Builder()
                .addInterceptor(chain -> {
                    String token = getToken(context);
                    Request.Builder builder = chain.request().newBuilder();
                    if (token != null && !token.isEmpty()) {
                        builder.addHeader("Authorization", "Bearer " + token);
                    }
                    return chain.proceed(builder.build());
                })
                .addInterceptor(logger)
                .build();

        return new Retrofit.Builder()
                .baseUrl(BuildConfig.API_BASE_URL)
                .client(client)
                .addConverterFactory(GsonConverterFactory.create())
                .build()
                .create(EventXpressApi.class);
    }

    private static SharedPreferences prefs(Context context) {
        return context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
    }
}
