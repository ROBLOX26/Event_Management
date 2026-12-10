package com.eventxpress.staff.ui;

import android.content.Intent;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.View;
import android.view.animation.AnimationUtils;
import androidx.appcompat.app.AppCompatActivity;
import com.eventxpress.staff.R;
import com.eventxpress.staff.network.ApiClient;

public class SplashActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_splash);

        View root = findViewById(android.R.id.content);
        if (root != null) {
            root.startAnimation(AnimationUtils.loadAnimation(this, R.anim.fade_slide_up));
        }

        new Handler(Looper.getMainLooper()).postDelayed(() -> {
            String token = ApiClient.getToken(this);
            Class<?> next = (token != null && !token.isEmpty()) ? MainActivity.class : LoginActivity.class;
            startActivity(new Intent(this, next));
            overridePendingTransition(android.R.anim.fade_in, android.R.anim.fade_out);
            finish();
        }, 800L);
    }
}
