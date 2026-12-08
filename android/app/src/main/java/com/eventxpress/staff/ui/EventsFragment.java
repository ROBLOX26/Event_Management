package com.eventxpress.staff.ui;

import android.content.Intent;
import android.os.Bundle;
import android.text.Editable;
import android.text.TextWatcher;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.fragment.app.Fragment;
import androidx.recyclerview.widget.LinearLayoutManager;
import com.eventxpress.staff.R;
import com.eventxpress.staff.databinding.FragmentEventsBinding;
import com.eventxpress.staff.network.ApiClient;
import com.eventxpress.staff.network.ApiModels.EventDto;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

import java.util.List;

public class EventsFragment extends Fragment {

    private FragmentEventsBinding binding;
    private EventAdapter adapter;
    private String selectedCategory = null;

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container, @Nullable Bundle savedInstanceState) {
        binding = FragmentEventsBinding.inflate(inflater, container, false);
        return binding.getRoot();
    }

    @Override
    public void onViewCreated(@NonNull View view, @Nullable Bundle savedInstanceState) {
        super.onViewCreated(view, savedInstanceState);

        adapter = new EventAdapter(ev -> {
            Intent intent = new Intent(requireContext(), EventDetailActivity.class);
            intent.putExtra(EventDetailActivity.EXTRA_EVENT_ID, ev.id);
            startActivity(intent);
        });
        binding.rvEvents.setLayoutManager(new LinearLayoutManager(requireContext()));
        binding.rvEvents.setAdapter(adapter);

        binding.chipGroupCategory.setOnCheckedStateChangeListener((group, checkedIds) -> {
            if (checkedIds.isEmpty() || checkedIds.contains(R.id.chipAll)) {
                selectedCategory = null;
            } else if (checkedIds.contains(R.id.chipConference)) {
                selectedCategory = "CONFERENCE";
            } else if (checkedIds.contains(R.id.chipWorkshop)) {
                selectedCategory = "WORKSHOP";
            } else if (checkedIds.contains(R.id.chipConcert)) {
                selectedCategory = "CONCERT";
            } else if (checkedIds.contains(R.id.chipHackathon)) {
                selectedCategory = "HACKATHON";
            }
            loadEvents();
        });

        binding.etSearchEvents.addTextChangedListener(new TextWatcher() {
            @Override public void beforeTextChanged(CharSequence s, int start, int count, int after) {}
            @Override public void onTextChanged(CharSequence s, int start, int before, int count) {}
            @Override public void afterTextChanged(Editable s) { loadEvents(); }
        });

        loadEvents();
    }

    private void loadEvents() {
        String q = binding.etSearchEvents.getText().toString().trim();
        ApiClient.create(requireContext()).getEvents(selectedCategory, q.isEmpty() ? null : q)
                .enqueue(new Callback<>() {
                    @Override
                    public void onResponse(@NonNull Call<List<EventDto>> call, @NonNull Response<List<EventDto>> response) {
                        if (isAdded() && response.isSuccessful() && response.body() != null) {
                            adapter.submitList(response.body());
                        }
                    }

                    @Override
                    public void onFailure(@NonNull Call<List<EventDto>> call, @NonNull Throwable t) {
                        // ignore transient typing failures
                    }
                });
    }
}
