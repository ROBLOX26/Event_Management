package com.eventxpress.staff.network;

import com.eventxpress.staff.network.ApiModels.*;
import java.util.List;
import retrofit2.Call;
import retrofit2.http.Body;
import retrofit2.http.GET;
import retrofit2.http.PATCH;
import retrofit2.http.POST;
import retrofit2.http.Path;
import retrofit2.http.Query;

public interface EventXpressApi {

    @POST("auth/login")
    Call<AuthResponse> login(@Body LoginRequest request);

    @POST("auth/register")
    Call<AuthResponse> register(@Body RegisterRequest request);

    @GET("profile")
    Call<UserDto> getProfile();

    @PATCH("profile")
    Call<UserDto> updateProfile(@Body ProfileUpdateRequest request);

    @GET("categories")
    Call<List<CategoryDto>> getCategories();

    @GET("events")
    Call<List<EventDto>> getEvents(@Query("category") String category, @Query("q") String query);

    @GET("events/{id}")
    Call<EventDto> getEvent(@Path("id") long id);

    @GET("events/{id}/reviews")
    Call<List<ReviewDto>> getEventReviews(@Path("id") long id);

    @POST("events/{id}/reviews")
    Call<ReviewDto> addEventReview(@Path("id") long id, @Body ReviewRequest request);

    @GET("bookings")
    Call<List<BookingDto>> getBookings();

    @POST("bookings")
    Call<BookingDto> createBooking(@Body BookingRequest request);

    @POST("bookings/{id}/cancel")
    Call<BookingDto> cancelBooking(@Path("id") long id);

    @GET("tickets")
    Call<List<TicketDto>> getTickets();

    @GET("payments")
    Call<List<PaymentDto>> getPayments();

    @GET("notifications")
    Call<List<NotificationDto>> getNotifications();

    @POST("notifications/read-all")
    Call<Void> markAllNotificationsRead();

    @GET("stations/occupancy")
    Call<List<StationSummary>> getStationsOccupancy();

    @POST("checkin/scan")
    Call<ScanTicketResponse> scanCheckIn(@Body ScanTicketRequest request);

    @POST("meals/claim")
    Call<MealClaimResponse> claimMealOrActivity(@Body MealClaimRequest request);
}
