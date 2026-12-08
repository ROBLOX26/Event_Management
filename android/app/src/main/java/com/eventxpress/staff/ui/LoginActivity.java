package com.eventxpress.staff.ui;

import android.content.Intent;
import android.os.Bundle;
import android.widget.Toast;
import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import com.eventxpress.staff.databinding.ActivityLoginBinding;
import com.eventxpress.staff.network.ApiClient;
import com.eventxpress.staff.network.ApiModels.AuthResponse;
import com.eventxpress.staff.network.ApiModels.LoginRequest;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class LoginActivity extends AppCompatActivity {

    private ActivityLoginBinding binding;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        String existingToken = ApiClient.getToken(this);
        if (existingToken != null && !existingToken.isEmpty()) {
            startActivity(new Intent(this, MainActivity.class));
            finish();
            return;
        }

        binding = ActivityLoginBinding.inflate(getLayoutInflater());
        setContentView(binding.getRoot());

        binding.etEmail.setText("aarav.s@example.com");
        binding.etPassword.setText("Attendee@123");

        binding.btnDemoAttendee.setOnClickListener(v -> {
            binding.etEmail.setText("aarav.s@example.com");
            binding.etPassword.setText("Attendee@123");
        });

        binding.btnDemoStaff.setOnClickListener(v -> {
            binding.etEmail.setText("organizer@eventxpress.com");
            binding.etPassword.setText("Organizer@123");
        });

        binding.tvGoRegister.setOnClickListener(v ->
                startActivity(new Intent(this, RegisterActivity.class)));

        binding.btnLogin.setOnClickListener(v -> attemptLogin());
    }

    private void attemptLogin() {
        String email = binding.etEmail.getText().toString().trim();
        String password = binding.etPassword.getText().toString();
        if (email.isEmpty() || password.isEmpty()) {
            Toast.makeText(this, "Enter email and password", Toast.LENGTH_SHORT).show();
            return;
        }

        binding.btnLogin.setEnabled(false);
        ApiClient.create(this).login(new LoginRequest(email, password)).enqueue(new Callback<>() {
            @Override
            public void onResponse(@NonNull Call<AuthResponse> call, @NonNull Response<AuthResponse> response) {
                binding.btnLogin.setEnabled(true);
                AuthResponse body = response.body();
                if (response.isSuccessful() && body != null && body.token != null) {
                    ApiClient.saveSession(LoginActivity.this, body);
                    startActivity(new Intent(LoginActivity.this, MainActivity.class));
                    finish();
                } else {
                    Toast.makeText(LoginActivity.this, "Login failed (" + response.code() + ")", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(@NonNull Call<AuthResponse> call, @NonNull Throwable t) {
                binding.btnLogin.setEnabled(true);
                Toast.makeText(LoginActivity.this, "Backend unreachable: " + t.getLocalizedMessage(), Toast.LENGTH_LONG).show();
            }
        });
    }
}
