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
import androidx.recyclerview.widget.LinearLayoutManager;
import com.eventxpress.staff.databinding.FragmentHomeBinding;
import com.eventxpress.staff.network.ApiClient;
import com.eventxpress.staff.network.ApiModels.EventDto;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

import java.util.List;

public class HomeFragment extends Fragment {

    private FragmentHomeBinding binding;
    private EventAdapter adapter;

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container, @Nullable Bundle savedInstanceState) {
        binding = FragmentHomeBinding.inflate(inflater, container, false);
        return binding.getRoot();
    }

    @Override
    public void onViewCreated(@NonNull View view, @Nullable Bundle savedInstanceState) {
        super.onViewCreated(view, savedInstanceState);

        binding.tvGreeting.setText("Hello, " + ApiClient.getStaffName(requireContext()));
        binding.btnOpenNotifications.setOnClickListener(v ->
                startActivity(new Intent(requireContext(), NotificationsActivity.class)));

        if (ApiClient.isStaff(requireContext())) {
            binding.cardStaffBanner.setVisibility(View.VISIBLE);
            binding.btnOpenScanner.setOnClickListener(v ->
                    startActivity(new Intent(requireContext(), ScannerActivity.class)));
        }

        adapter = new EventAdapter(ev -> {
            Intent intent = new Intent(requireContext(), EventDetailActivity.class);
            intent.putExtra(EventDetailActivity.EXTRA_EVENT_ID, ev.id);
            startActivity(intent);
        });
        binding.rvFeaturedEvents.setLayoutManager(new LinearLayoutManager(requireContext()));
        binding.rvFeaturedEvents.setAdapter(adapter);

        ApiClient.create(requireContext()).getEvents(null, null).enqueue(new Callback<>() {
            @Override
            public void onResponse(@NonNull Call<List<EventDto>> call, @NonNull Response<List<EventDto>> response) {
                if (isAdded() && response.isSuccessful() && response.body() != null) {
                    adapter.submitList(response.body());
                }
            }

            @Override
            public void onFailure(@NonNull Call<List<EventDto>> call, @NonNull Throwable t) {
                if (isAdded()) {
                    Toast.makeText(requireContext(), "Could not load events", Toast.LENGTH_SHORT).show();
                }
            }
        });
    }
}
