package com.eventxpress.staff.ui;

import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Toast;
import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.fragment.app.Fragment;
import androidx.recyclerview.widget.LinearLayoutManager;
import com.eventxpress.staff.databinding.FragmentTicketsBinding;
import com.eventxpress.staff.network.ApiClient;
import com.eventxpress.staff.network.ApiModels.BookingDto;
import com.eventxpress.staff.network.ApiModels.TicketDto;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

import java.util.List;

public class TicketsFragment extends Fragment {

    private FragmentTicketsBinding binding;
    private TicketAdapter adapter;

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container, @Nullable Bundle savedInstanceState) {
        binding = FragmentTicketsBinding.inflate(inflater, container, false);
        return binding.getRoot();
    }

    @Override
    public void onViewCreated(@NonNull View view, @Nullable Bundle savedInstanceState) {
        super.onViewCreated(view, savedInstanceState);

        adapter = new TicketAdapter(this::cancelBooking);
        binding.rvTickets.setLayoutManager(new LinearLayoutManager(requireContext()));
        binding.rvTickets.setAdapter(adapter);
        loadTickets();
    }

    @Override
    public void onResume() {
        super.onResume();
        if (binding != null) loadTickets();
    }

    private void loadTickets() {
        ApiClient.create(requireContext()).getTickets().enqueue(new Callback<>() {
            @Override
            public void onResponse(@NonNull Call<List<TicketDto>> call, @NonNull Response<List<TicketDto>> response) {
                if (isAdded() && response.isSuccessful() && response.body() != null) {
                    adapter.submitList(response.body());
                }
            }

            @Override
            public void onFailure(@NonNull Call<List<TicketDto>> call, @NonNull Throwable t) {
                if (isAdded()) {
                    Toast.makeText(requireContext(), "Could not load tickets", Toast.LENGTH_SHORT).show();
                }
            }
        });
    }

    private void cancelBooking(TicketDto ticket) {
        ApiClient.create(requireContext()).cancelBooking(ticket.bookingId).enqueue(new Callback<>() {
            @Override
            public void onResponse(@NonNull Call<BookingDto> call, @NonNull Response<BookingDto> response) {
                if (isAdded() && response.isSuccessful()) {
                    Toast.makeText(requireContext(), "Booking cancelled & seats released.", Toast.LENGTH_SHORT).show();
                    loadTickets();
                } else if (isAdded()) {
                    Toast.makeText(requireContext(), "Cancel failed (" + response.code() + ")", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(@NonNull Call<BookingDto> call, @NonNull Throwable t) {}
        });
    }
}
