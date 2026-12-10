package com.eventxpress.staff.ui;

import android.graphics.Bitmap;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.view.animation.AnimationUtils;
import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;
import com.eventxpress.staff.R;
import com.eventxpress.staff.databinding.ItemTicketCardBinding;
import com.eventxpress.staff.network.ApiModels.TicketDto;
import com.eventxpress.staff.util.QrUtils;

import java.util.ArrayList;
import java.util.List;

public class TicketAdapter extends RecyclerView.Adapter<TicketAdapter.VH> {

    public interface OnCancelListener {
        void onCancelBooking(TicketDto ticket);
    }

    private final List<TicketDto> items = new ArrayList<>();
    private final OnCancelListener cancelListener;

    public TicketAdapter(OnCancelListener cancelListener) {
        this.cancelListener = cancelListener;
    }

    public void submitList(List<TicketDto> next) {
        items.clear();
        if (next != null) items.addAll(next);
        notifyDataSetChanged();
    }

    @NonNull
    @Override
    public VH onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        ItemTicketCardBinding binding = ItemTicketCardBinding.inflate(
                LayoutInflater.from(parent.getContext()), parent, false);
        return new VH(binding);
    }

    @Override
    public void onBindViewHolder(@NonNull VH holder, int position) {
        TicketDto t = items.get(position);
        holder.binding.tvTicketCode.setText(t.ticketCode + " • " + t.status);
        holder.binding.tvTicketEvent.setText(t.eventTitle);
        holder.binding.tvTicketMeta.setText(
                t.venueName + ", " + t.venueCity + " • Seat " + t.seatNumber + "\n" + QrUtils.formatDate(t.eventStartTime)
        );

        Bitmap qr = QrUtils.generateQrBitmap(t.qrPayload != null ? t.qrPayload : t.ticketCode, 220);
        if (qr != null) {
            holder.binding.ivQrCode.setImageBitmap(qr);
        }

        boolean canCancel = "VALID".equalsIgnoreCase(t.status);
        holder.binding.btnCancelBooking.setVisibility(canCancel ? View.VISIBLE : View.GONE);
        holder.binding.btnCancelBooking.setOnClickListener(v -> cancelListener.onCancelBooking(t));
        holder.itemView.startAnimation(
                AnimationUtils.loadAnimation(holder.itemView.getContext(), R.anim.fade_slide_up));
    }

    @Override
    public int getItemCount() {
        return items.size();
    }

    static class VH extends RecyclerView.ViewHolder {
        final ItemTicketCardBinding binding;

        VH(ItemTicketCardBinding binding) {
            super(binding.getRoot());
            this.binding = binding;
        }
    }
}
