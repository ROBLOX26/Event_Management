package com.eventxpress.staff.ui;

import android.content.Intent;
import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Toast;
import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.fragment.app.Fragment;
import com.eventxpress.staff.databinding.FragmentProfileBinding;
import com.eventxpress.staff.network.ApiClient;
import com.eventxpress.staff.network.ApiModels.ProfileUpdateRequest;
import com.eventxpress.staff.network.ApiModels.UserDto;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class ProfileFragment extends Fragment {

    private FragmentProfileBinding binding;

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container, @Nullable Bundle savedInstanceState) {
        binding = FragmentProfileBinding.inflate(inflater, container, false);
        return binding.getRoot();
    }

    @Override
    public void onViewCreated(@NonNull View view, @Nullable Bundle savedInstanceState) {
        super.onViewCreated(view, savedInstanceState);

        binding.tvRoleBadge.setText(ApiClient.getRole(requireContext()));
        if (ApiClient.isStaff(requireContext())) {
            binding.btnStaffScanner.setVisibility(View.VISIBLE);
            binding.btnStaffScanner.setOnClickListener(v ->
                    startActivity(new Intent(requireContext(), ScannerActivity.class)));
        }

        binding.btnPaymentHistory.setOnClickListener(v ->
                startActivity(new Intent(requireContext(), PaymentsActivity.class)));
        binding.btnNotifications.setOnClickListener(v ->
                startActivity(new Intent(requireContext(), NotificationsActivity.class)));

        binding.btnSignOut.setOnClickListener(v -> {
            ApiClient.clearSession(requireContext());
            Intent i = new Intent(requireContext(), LoginActivity.class);
            i.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
            startActivity(i);
        });

        binding.btnSaveProfile.setOnClickListener(v -> saveProfile());
        loadProfile();
    }

    private void loadProfile() {
        ApiClient.create(requireContext()).getProfile().enqueue(new Callback<>() {
            @Override
            public void onResponse(@NonNull Call<UserDto> call, @NonNull Response<UserDto> response) {
                if (isAdded() && response.isSuccessful() && response.body() != null) {
                    UserDto u = response.body();
                    binding.etProfileName.setText(u.fullName);
                    binding.etProfilePhone.setText(u.phone);
                    binding.etProfileOrg.setText(u.organization);
                    binding.tvRoleBadge.setText(u.role + " • " + u.email);
                }
            }

            @Override
            public void onFailure(@NonNull Call<UserDto> call, @NonNull Throwable t) {}
        });
    }

    private void saveProfile() {
        String name = binding.etProfileName.getText().toString().trim();
        String phone = binding.etProfilePhone.getText().toString().trim();
        String org = binding.etProfileOrg.getText().toString().trim();
        ApiClient.create(requireContext()).updateProfile(new ProfileUpdateRequest(name, phone, org))
                .enqueue(new Callback<>() {
                    @Override
                    public void onResponse(@NonNull Call<UserDto> call, @NonNull Response<UserDto> response) {
                        if (isAdded() && response.isSuccessful()) {
                            Toast.makeText(requireContext(), "Profile updated!", Toast.LENGTH_SHORT).show();
                        }
                    }

                    @Override
                    public void onFailure(@NonNull Call<UserDto> call, @NonNull Throwable t) {}
                });
    }
}
