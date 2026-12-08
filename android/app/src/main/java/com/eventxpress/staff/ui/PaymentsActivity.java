package com.eventxpress.staff.ui;

import android.os.Bundle;
import android.widget.ArrayAdapter;
import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import com.eventxpress.staff.databinding.ActivityListScreenBinding;
import com.eventxpress.staff.network.ApiClient;
import com.eventxpress.staff.network.ApiModels.PaymentDto;
import com.eventxpress.staff.util.QrUtils;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

import java.util.ArrayList;
import java.util.List;

public class PaymentsActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        ActivityListScreenBinding binding = ActivityListScreenBinding.inflate(getLayoutInflater());
        setContentView(binding.getRoot());

        binding.tvScreenTitle.setText("Payment History");
        binding.btnBack.setOnClickListener(v -> finish());

        ApiClient.create(this).getPayments().enqueue(new Callback<>() {
            @Override
            public void onResponse(@NonNull Call<List<PaymentDto>> call, @NonNull Response<List<PaymentDto>> response) {
                if (response.isSuccessful() && response.body() != null) {
                    List<String> rows = new ArrayList<>();
                    for (PaymentDto p : response.body()) {
                        rows.add(p.transactionRef + " • " + p.status + "\n"
                                + p.eventTitle + " — " + QrUtils.formatMoney(p.amount)
                                + " (" + p.channel + " • " + p.gatewayMode + ")");
                    }
                    binding.listItems.setAdapter(new ArrayAdapter<>(
                            PaymentsActivity.this, android.R.layout.simple_list_item_1, rows));
                }
            }

            @Override
            public void onFailure(@NonNull Call<List<PaymentDto>> call, @NonNull Throwable t) {}
        });
    }
}
