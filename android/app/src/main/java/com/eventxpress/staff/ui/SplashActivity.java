package com.eventxpress.staff.ui;

import android.content.Intent;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import androidx.appcompat.app.AppCompatActivity;
import com.eventxpress.staff.R;
import com.eventxpress.staff.network.ApiClient;

public class SplashActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_splash);

        new Handler(Looper.getMainLooper()).postDelayed(() -> {
            String token = ApiClient.getToken(this);
            Class<?> next = (token != null && !token.isEmpty()) ? MainActivity.class : LoginActivity.class;
            startActivity(new Intent(this, next));
            finish();
        }, 800L);
    }
}
