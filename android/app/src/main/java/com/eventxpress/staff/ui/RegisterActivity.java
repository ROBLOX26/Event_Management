package com.eventxpress.staff.ui;

import android.content.Intent;
import android.os.Bundle;
import android.widget.Toast;
import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import com.eventxpress.staff.databinding.ActivityRegisterBinding;
import com.eventxpress.staff.network.ApiClient;
import com.eventxpress.staff.network.ApiModels.AuthResponse;
import com.eventxpress.staff.network.ApiModels.RegisterRequest;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class RegisterActivity extends AppCompatActivity {

    private ActivityRegisterBinding binding;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = ActivityRegisterBinding.inflate(getLayoutInflater());
        setContentView(binding.getRoot());

        binding.tvBackLogin.setOnClickListener(v -> finish());
        binding.btnRegister.setOnClickListener(v -> submitRegistration());
    }

    private void submitRegistration() {
        String name = binding.etFullName.getText().toString().trim();
        String email = binding.etEmail.getText().toString().trim();
        String phone = binding.etPhone.getText().toString().trim();
        String org = binding.etOrganization.getText().toString().trim();
        String password = binding.etPassword.getText().toString();

        if (name.length() < 2 || email.isEmpty() || phone.length() < 10 || password.length() < 6) {
            Toast.makeText(this, "Please fill all required fields accurately.", Toast.LENGTH_SHORT).show();
            return;
        }

        binding.btnRegister.setEnabled(false);
        ApiClient.create(this).register(new RegisterRequest(name, email, phone, password, org))
                .enqueue(new Callback<>() {
                    @Override
                    public void onResponse(@NonNull Call<AuthResponse> call, @NonNull Response<AuthResponse> response) {
                        binding.btnRegister.setEnabled(true);
                        AuthResponse body = response.body();
                        if (response.isSuccessful() && body != null && body.token != null) {
                            ApiClient.saveSession(RegisterActivity.this, body);
                            Toast.makeText(RegisterActivity.this, "Welcome to EventXpress!", Toast.LENGTH_SHORT).show();
                            startActivity(new Intent(RegisterActivity.this, MainActivity.class));
                            finish();
                        } else {
                            Toast.makeText(RegisterActivity.this, "Registration failed (" + response.code() + ")", Toast.LENGTH_SHORT).show();
                        }
                    }

                    @Override
                    public void onFailure(@NonNull Call<AuthResponse> call, @NonNull Throwable t) {
                        binding.btnRegister.setEnabled(true);
                        Toast.makeText(RegisterActivity.this, "Network error: " + t.getLocalizedMessage(), Toast.LENGTH_LONG).show();
                    }
                });
    }
}
