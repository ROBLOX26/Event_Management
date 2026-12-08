package com.eventxpress.staff.ui;

import android.os.Bundle;
import android.widget.ArrayAdapter;
import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import com.eventxpress.staff.databinding.ActivityListScreenBinding;
import com.eventxpress.staff.network.ApiClient;
import com.eventxpress.staff.network.ApiModels.NotificationDto;
import com.eventxpress.staff.util.QrUtils;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

import java.util.ArrayList;
import java.util.List;

public class NotificationsActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        ActivityListScreenBinding binding = ActivityListScreenBinding.inflate(getLayoutInflater());
        setContentView(binding.getRoot());

        binding.tvScreenTitle.setText("Notifications");
        binding.btnBack.setOnClickListener(v -> finish());

        ApiClient.create(this).getNotifications().enqueue(new Callback<>() {
            @Override
            public void onResponse(@NonNull Call<List<NotificationDto>> call, @NonNull Response<List<NotificationDto>> response) {
                if (response.isSuccessful() && response.body() != null) {
                    List<String> rows = new ArrayList<>();
                    for (NotificationDto n : response.body()) {
                        rows.add(n.title + "\n" + n.message + "\n" + QrUtils.formatDate(n.createdAt));
                    }
                    binding.listItems.setAdapter(new ArrayAdapter<>(
                            NotificationsActivity.this, android.R.layout.simple_list_item_1, rows));
                }
            }

            @Override
            public void onFailure(@NonNull Call<List<NotificationDto>> call, @NonNull Throwable t) {}
        });
    }
}
