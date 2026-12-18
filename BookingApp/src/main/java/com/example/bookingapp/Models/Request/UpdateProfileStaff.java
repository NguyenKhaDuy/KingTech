package com.example.bookingapp.Models.Request;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateProfileStaff extends RegisterCustomerRequest{
    private String staffId;
}
