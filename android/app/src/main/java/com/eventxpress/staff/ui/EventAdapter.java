package com.eventxpress.staff.ui;

import android.view.LayoutInflater;
import android.view.ViewGroup;
import android.view.animation.AnimationUtils;
import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;
import com.eventxpress.staff.R;
import com.eventxpress.staff.databinding.ItemEventCardBinding;
import com.eventxpress.staff.network.ApiModels.EventDto;
import com.eventxpress.staff.util.QrUtils;

import java.util.ArrayList;
import java.util.List;

public class EventAdapter extends RecyclerView.Adapter<EventAdapter.VH> {

    public interface OnEventClickListener {
        void onEventClick(EventDto event);
    }

    private final List<EventDto> items = new ArrayList<>();
    private final OnEventClickListener listener;

    public EventAdapter(OnEventClickListener listener) {
        this.listener = listener;
    }

    public void submitList(List<EventDto> next) {
        items.clear();
        if (next != null) items.addAll(next);
        notifyDataSetChanged();
    }

    @NonNull
    @Override
    public VH onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        ItemEventCardBinding binding = ItemEventCardBinding.inflate(
                LayoutInflater.from(parent.getContext()), parent, false);
        return new VH(binding);
    }

    @Override
    public void onBindViewHolder(@NonNull VH holder, int position) {
        EventDto ev = items.get(position);
        int sold = Math.max(0, ev.totalSeats - ev.availableSeats);
        int pct = ev.totalSeats > 0 ? Math.min(100, (int) Math.round((sold * 100.0) / ev.totalSeats)) : 0;

        holder.binding.tvCategory.setText(ev.formatName != null ? ev.formatName : ev.category);
        holder.binding.tvStatus.setText("● " + ("PUBLISHED".equals(ev.status) ? "Active" : ev.status));
        holder.binding.tvDate.setText(QrUtils.formatDate(ev.startTime));
        holder.binding.tvTitle.setText(ev.title);
        String venue = ev.venue != null ? ev.venue.name + ", " + ev.venue.city : "";
        holder.binding.tvVenue.setText(venue);
        holder.binding.pbOccupancy.setProgress(pct);
        holder.binding.tvPercent.setText(pct + "%");
        holder.binding.tvPrice.setText(QrUtils.formatMoney(ev.ticketPrice));
        holder.itemView.setOnClickListener(v -> listener.onEventClick(ev));
        holder.itemView.startAnimation(
                AnimationUtils.loadAnimation(holder.itemView.getContext(), R.anim.fade_slide_up));
    }

    @Override
    public int getItemCount() {
        return items.size();
    }

    static class VH extends RecyclerView.ViewHolder {
        final ItemEventCardBinding binding;

        VH(ItemEventCardBinding binding) {
            super(binding.getRoot());
            this.binding = binding;
        }
    }
}
