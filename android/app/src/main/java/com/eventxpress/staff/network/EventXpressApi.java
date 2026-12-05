package com.eventxpress.staff.network;

import com.eventxpress.staff.network.ApiModels.*;
import java.util.List;
import retrofit2.Call;
import retrofit2.http.Body;
import retrofit2.http.GET;
import retrofit2.http.POST;

public interface EventXpressApi {

    @POST("auth/login")
    Call<AuthResponse> login(@Body LoginRequest request);

    @GET("stations/occupancy")
    Call<List<StationSummary>> getStationsOccupancy();

    @POST("checkin/scan")
    Call<ScanTicketResponse> scanCheckIn(@Body ScanTicketRequest request);

    @POST("meals/claim")
    Call<MealClaimResponse> claimMealOrActivity(@Body MealClaimRequest request);
}
