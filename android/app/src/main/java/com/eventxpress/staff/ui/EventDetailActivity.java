package com.eventxpress.staff.ui;

import android.os.Bundle;
import android.widget.Toast;
import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import com.eventxpress.staff.R;
import com.eventxpress.staff.databinding.ActivityEventDetailBinding;
import com.eventxpress.staff.network.ApiClient;
import com.eventxpress.staff.network.ApiModels.*;
import com.eventxpress.staff.util.QrUtils;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

import java.util.List;

public class EventDetailActivity extends AppCompatActivity {

    public static final String EXTRA_EVENT_ID = "event_id";

    private ActivityEventDetailBinding binding;
    private EventDto event;
    private int seatCount = 1;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = ActivityEventDetailBinding.inflate(getLayoutInflater());
        setContentView(binding.getRoot());

        long eventId = getIntent().getLongExtra(EXTRA_EVENT_ID, -1L);
        binding.btnBack.setOnClickListener(v -> finish());

        binding.btnSeatMinus.setOnClickListener(v -> {
            if (seatCount > 1) {
                seatCount--;
                updatePriceQuote();
            }
        });
        binding.btnSeatPlus.setOnClickListener(v -> {
            if (event != null && seatCount < Math.min(20, event.availableSeats)) {
                seatCount++;
                updatePriceQuote();
            }
        });

        binding.btnConfirmBooking.setOnClickListener(v -> submitBooking());
        binding.btnPostReview.setOnClickListener(v -> submitReview());

        loadEvent(eventId);
        loadReviews(eventId);
    }

    private void loadEvent(long id) {
        ApiClient.create(this).getEvent(id).enqueue(new Callback<>() {
            @Override
            public void onResponse(@NonNull Call<EventDto> call, @NonNull Response<EventDto> response) {
                if (response.isSuccessful() && response.body() != null) {
                    event = response.body();
                    binding.tvDetailCategory.setText(event.formatName != null ? event.formatName : event.category);
                    binding.tvDetailTitle.setText(event.title);
                    String venue = event.venue != null ? event.venue.name + ", " + event.venue.city : "";
                    binding.tvDetailMeta.setText(venue + " • " + QrUtils.formatDate(event.startTime)
                            + " • " + event.availableSeats + " seats left");
                    binding.tvDetailDesc.setText(event.description);
                    binding.tvDetailHighlights.setText("Format Perks: " + event.highlights);
                    updatePriceQuote();
                }
            }

            @Override
            public void onFailure(@NonNull Call<EventDto> call, @NonNull Throwable t) {
                Toast.makeText(EventDetailActivity.this, "Failed to load event", Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void updatePriceQuote() {
        binding.tvSeatCount.setText(seatCount + (seatCount == 1 ? " Seat" : " Seats"));
        if (event != null) {
            double total = QrUtils.estimateTotal(event.category, event.ticketPrice, seatCount);
            binding.tvEstimatedTotal.setText("Total: " + QrUtils.formatMoney(total));
        }
    }

    private String selectedChannel() {
        int checkedId = binding.rgPaymentChannel.getCheckedRadioButtonId();
        if (checkedId == R.id.rbCard) return "CARD";
        if (checkedId == R.id.rbWallet) return "WALLET";
        return "UPI";
    }

    private void submitBooking() {
        if (event == null) return;
        binding.btnConfirmBooking.setEnabled(false);
        ApiClient.create(this).createBooking(
                new BookingRequest(event.id, seatCount, selectedChannel(), "Booked via Android app"))
                .enqueue(new Callback<>() {
                    @Override
                    public void onResponse(@NonNull Call<BookingDto> call, @NonNull Response<BookingDto> response) {
                        binding.btnConfirmBooking.setEnabled(true);
                        if (response.isSuccessful() && response.body() != null) {
                            Toast.makeText(EventDetailActivity.this,
                                    "Confirmed! Pass " + response.body().bookingReference + " is in Tickets.",
                                    Toast.LENGTH_LONG).show();
                            finish();
                        } else {
                            Toast.makeText(EventDetailActivity.this,
                                    "Booking failed (" + response.code() + ")", Toast.LENGTH_SHORT).show();
                        }
                    }

                    @Override
                    public void onFailure(@NonNull Call<BookingDto> call, @NonNull Throwable t) {
                        binding.btnConfirmBooking.setEnabled(true);
                        Toast.makeText(EventDetailActivity.this, "Network error", Toast.LENGTH_SHORT).show();
                    }
                });
    }

    private void loadReviews(long eventId) {
        ApiClient.create(this).getEventReviews(eventId).enqueue(new Callback<>() {
            @Override
            public void onResponse(@NonNull Call<List<ReviewDto>> call, @NonNull Response<List<ReviewDto>> response) {
                if (response.isSuccessful() && response.body() != null) {
                    List<ReviewDto> list = response.body();
                    if (list.isEmpty()) {
                        binding.tvReviewsSummary.setText("No reviews yet. Be the first!");
                        return;
                    }
                    StringBuilder sb = new StringBuilder();
                    for (ReviewDto r : list) {
                        sb.append("★ ").append(r.rating).append("/5 — ").append(r.userName)
                                .append("\n").append(r.comment).append("\n\n");
                    }
                    binding.tvReviewsSummary.setText(sb.toString().trim());
                }
            }

            @Override
            public void onFailure(@NonNull Call<List<ReviewDto>> call, @NonNull Throwable t) {}
        });
    }

    private void submitReview() {
        if (event == null) return;
        String text = binding.etReviewComment.getText().toString().trim();
        if (text.length() < 5) {
            Toast.makeText(this, "Enter at least 5 characters.", Toast.LENGTH_SHORT).show();
            return;
        }
        ApiClient.create(this).addEventReview(event.id, new ReviewRequest(5, text))
                .enqueue(new Callback<>() {
                    @Override
                    public void onResponse(@NonNull Call<ReviewDto> call, @NonNull Response<ReviewDto> response) {
                        if (response.isSuccessful()) {
                            binding.etReviewComment.setText("");
                            Toast.makeText(EventDetailActivity.this, "Review posted!", Toast.LENGTH_SHORT).show();
                            loadReviews(event.id);
                        } else {
                            Toast.makeText(EventDetailActivity.this,
                                    "Review failed (" + response.code() + ")", Toast.LENGTH_SHORT).show();
                        }
                    }

                    @Override
                    public void onFailure(@NonNull Call<ReviewDto> call, @NonNull Throwable t) {}
                });
    }
}
