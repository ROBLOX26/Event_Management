package com.eventxpress.staff.ui;

import android.Manifest;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.media.Image;
import android.os.Bundle;
import android.widget.ArrayAdapter;
import android.widget.Toast;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.annotation.NonNull;
import androidx.annotation.OptIn;
import androidx.appcompat.app.AppCompatActivity;
import androidx.camera.core.CameraSelector;
import androidx.camera.core.ExperimentalGetImage;
import androidx.camera.core.ImageAnalysis;
import androidx.camera.core.Preview;
import androidx.camera.lifecycle.ProcessCameraProvider;
import androidx.core.content.ContextCompat;
import com.eventxpress.staff.databinding.ActivityScannerBinding;
import com.eventxpress.staff.network.ApiClient;
import com.eventxpress.staff.network.ApiModels.*;
import com.eventxpress.staff.network.EventXpressApi;
import com.google.common.util.concurrent.ListenableFuture;
import com.google.gson.Gson;
import com.google.mlkit.vision.barcode.BarcodeScanner;
import com.google.mlkit.vision.barcode.BarcodeScanning;
import com.google.mlkit.vision.barcode.common.Barcode;
import com.google.mlkit.vision.common.InputImage;
import okhttp3.ResponseBody;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * On-the-Ground Staff Operations Hub in Java (Slides 4, 7, 8, 9, 10, 20).
 * Supports CameraX + ML Kit QR scanning and manual TicketCode verification
 * for Venue Gate Check-In and Meal/Activity Double-Dip Prevention.
 */
public class ScannerActivity extends AppCompatActivity {

    private ActivityScannerBinding binding;
    private EventXpressApi api;
    private final Gson gson = new Gson();
    private final ExecutorService cameraExecutor = Executors.newSingleThreadExecutor();

    private List<StationSummary> stations = Collections.emptyList();
    private String lastScannedPayload = "";
    private long lastScanTimestampMs = 0L;

    private final ActivityResultLauncher<String> cameraPermissionLauncher =
            registerForActivityResult(new ActivityResultContracts.RequestPermission(), granted -> {
                if (granted) {
                    startCameraScanner();
                } else {
                    Toast.makeText(this, "Camera permission denied; use manual code input.", Toast.LENGTH_LONG).show();
                }
            });

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = ActivityScannerBinding.inflate(getLayoutInflater());
        setContentView(binding.getRoot());

        api = ApiClient.create(this);
        binding.tvStaffHeader.setText("Staff Ops: " + ApiClient.getStaffName(this));

        binding.btnLogout.setOnClickListener(v -> {
            ApiClient.clearSession(this);
            startActivity(new Intent(this, LoginActivity.class));
            finish();
        });

        binding.btnVerifyManual.setOnClickListener(v -> {
            String payload = binding.etManualQr.getText().toString().trim();
            if (!payload.isEmpty()) {
                dispatchScan(payload);
            }
        });

        loadStations();
        ensureCameraAndStart();
    }

    private void ensureCameraAndStart() {
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) {
            startCameraScanner();
        } else {
            cameraPermissionLauncher.launch(Manifest.permission.CAMERA);
        }
    }

    @OptIn(markerClass = ExperimentalGetImage.class)
    private void startCameraScanner() {
        ListenableFuture<ProcessCameraProvider> providerFuture = ProcessCameraProvider.getInstance(this);
        providerFuture.addListener(() -> {
            try {
                ProcessCameraProvider cameraProvider = providerFuture.get();
                Preview preview = new Preview.Builder().build();
                preview.setSurfaceProvider(binding.previewView.getSurfaceProvider());

                BarcodeScanner scanner = BarcodeScanning.getClient();
                ImageAnalysis analysis = new ImageAnalysis.Builder()
                        .setBackpressureStrategy(ImageAnalysis.STRATEGY_KEEP_ONLY_LATEST)
                        .build();

                analysis.setAnalyzer(cameraExecutor, imageProxy -> {
                    Image mediaImage = imageProxy.getImage();
                    if (mediaImage == null) {
                        imageProxy.close();
                        return;
                    }
                    InputImage inputImage = InputImage.fromMediaImage(
                            mediaImage, imageProxy.getImageInfo().getRotationDegrees());
                    scanner.process(inputImage)
                            .addOnSuccessListener(barcodes -> {
                                if (barcodes.isEmpty()) return;
                                Barcode first = barcodes.get(0);
                                String raw = first.getRawValue();
                                long now = System.currentTimeMillis();
                                if (raw != null && !raw.isEmpty()
                                        && (!raw.equals(lastScannedPayload) || now - lastScanTimestampMs > 3000L)) {
                                    lastScannedPayload = raw;
                                    lastScanTimestampMs = now;
                                    runOnUiThread(() -> {
                                        binding.etManualQr.setText(raw);
                                        dispatchScan(raw);
                                    });
                                }
                            })
                            .addOnCompleteListener(task -> imageProxy.close());
                });

                cameraProvider.unbindAll();
                cameraProvider.bindToLifecycle(this, CameraSelector.DEFAULT_BACK_CAMERA, preview, analysis);
            } catch (Exception e) {
                Toast.makeText(this, "Camera init failed: " + e.getLocalizedMessage(), Toast.LENGTH_SHORT).show();
            }
        }, ContextCompat.getMainExecutor(this));
    }

    private void loadStations() {
        api.getStationsOccupancy().enqueue(new Callback<>() {
            @Override
            public void onResponse(@NonNull Call<List<StationSummary>> call, @NonNull Response<List<StationSummary>> response) {
                if (response.isSuccessful() && response.body() != null) {
                    stations = response.body();
                    List<String> labels = new ArrayList<>();
                    for (StationSummary s : stations) {
                        labels.add(s.name + " (" + s.currentOccupancy + "/" + s.maxCapacity + ")");
                    }
                    ArrayAdapter<String> adapter = new ArrayAdapter<>(
                            ScannerActivity.this, android.R.layout.simple_spinner_dropdown_item, labels);
                    binding.spinnerStation.setAdapter(adapter);
                }
            }

            @Override
            public void onFailure(@NonNull Call<List<StationSummary>> call, @NonNull Throwable t) {
                Toast.makeText(ScannerActivity.this, "Failed to load stations", Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void dispatchScan(String qrPayload) {
        int idx = binding.spinnerStation.getSelectedItemPosition();
        StationSummary selectedStation = (idx >= 0 && idx < stations.size()) ? stations.get(idx) : null;
        boolean isMealMode = binding.switchMealMode.isChecked();

        if (!isMealMode) {
            Long stationId = selectedStation != null ? selectedStation.stationId : null;
            api.scanCheckIn(new ScanTicketRequest(qrPayload, stationId)).enqueue(new Callback<>() {
                @Override
                public void onResponse(@NonNull Call<ScanTicketResponse> call, @NonNull Response<ScanTicketResponse> response) {
                    ScanTicketResponse body = parseOrError(response.body(), response.errorBody(), ScanTicketResponse.class);
                    if (body != null) {
                        renderResult(
                                body.accessGranted,
                                body.status,
                                body.message + "\nTicket: " + safe(body.ticketCode) + " | Attendee: " + safe(body.attendeeName)
                        );
                        loadStations();
                    }
                }

                @Override
                public void onFailure(@NonNull Call<ScanTicketResponse> call, @NonNull Throwable t) {
                    renderResult(false, "NETWORK ERROR", safe(t.getLocalizedMessage()));
                }
            });
        } else {
            if (selectedStation == null) return;
            api.claimMealOrActivity(new MealClaimRequest(qrPayload, selectedStation.stationId, "MEAL"))
                    .enqueue(new Callback<>() {
                        @Override
                        public void onResponse(@NonNull Call<MealClaimResponse> call, @NonNull Response<MealClaimResponse> response) {
                            MealClaimResponse body = parseOrError(response.body(), response.errorBody(), MealClaimResponse.class);
                            if (body != null) {
                                renderResult(
                                        body.valid,
                                        body.status,
                                        body.message + "\nStation: " + safe(body.stationName) + " | Attendee: " + safe(body.attendeeName)
                                );
                                loadStations();
                            }
                        }

                        @Override
                        public void onFailure(@NonNull Call<MealClaimResponse> call, @NonNull Throwable t) {
                            renderResult(false, "NETWORK ERROR", safe(t.getLocalizedMessage()));
                        }
                    });
        }
    }

    private <T> T parseOrError(T body, ResponseBody errorBody, Class<T> clazz) {
        if (body != null) return body;
        if (errorBody == null) return null;
        try {
            return gson.fromJson(errorBody.string(), clazz);
        } catch (Exception e) {
            return null;
        }
    }

    private void renderResult(boolean granted, String title, String detail) {
        binding.cardResult.setCardBackgroundColor(
                granted ? Color.parseColor("#14532D") : Color.parseColor("#7F1D1D"));
        binding.tvResultTitle.setText(title);
        binding.tvResultDetail.setText(detail);
    }

    private String safe(String value) {
        return value != null ? value : "-";
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        cameraExecutor.shutdown();
    }
}
