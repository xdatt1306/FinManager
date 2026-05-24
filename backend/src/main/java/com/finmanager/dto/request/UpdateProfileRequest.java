package com.finmanager.dto.request;

import jakarta.validation.constraints.Size;
import lombok.Data;

import java.time.LocalDate;

@Data
public class UpdateProfileRequest {

    @Size(max = 100, message = "Full name must not exceed 100 characters")
    private String fullName;

    @Size(max = 20, message = "Phone must not exceed 20 characters")
    private String phone;

    private LocalDate dateOfBirth;

    @Size(max = 10)
    private String gender;

    private String bio;

    @Size(max = 50)
    private String occupation;

    @Size(max = 255)
    private String address;

    @Size(max = 100)
    private String city;

    @Size(max = 100)
    private String country;

    private Double latitude;
    private Double longitude;

    @Size(max = 10)
    private String preferredCurrency;

    @Size(max = 50)
    private String timezone;
}
