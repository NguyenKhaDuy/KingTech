package com.example.bookingapp.API;

import com.example.bookingapp.Entity.TypeSendVoucher;
import com.example.bookingapp.Entity.VoucherStatus;
import com.example.bookingapp.Models.DTO.CustomerVouchersDTO;
import com.example.bookingapp.Models.DTO.DataDTO;
import com.example.bookingapp.Models.DTO.ErrorDTO;
import com.example.bookingapp.Models.DTO.VoucherDTO;
import com.example.bookingapp.Models.Request.SendVoucherRequest;
import com.example.bookingapp.Models.Request.VoucherRequest;
import com.example.bookingapp.Models.Response.MessageResponse;
import com.example.bookingapp.Services.VouchersService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class VoucherApi {
    @Autowired
    VouchersService vouchersService;

    @GetMapping(value = "/api/admin/voucher")
    public ResponseEntity<Object> getVouchers(@RequestParam(name = "pageNo", defaultValue = "1") Integer pahgeNo) {
        DataDTO dataDTO = new DataDTO();
        Page<VoucherDTO> voucherDTOS = vouchersService.getAllVouchers(pahgeNo);
        dataDTO.setData(voucherDTOS.getContent());
        dataDTO.setMessage("Success");
        dataDTO.setHttpStatus(HttpStatus.OK);
        dataDTO.setCurrent_page(pahgeNo);
        dataDTO.setTotal_page(voucherDTOS.getTotalPages());
        return new ResponseEntity<>(dataDTO, HttpStatus.OK);
    }

    @GetMapping(value = "/api/voucher/id={id}")
    public ResponseEntity<Object> getVoucherById(@PathVariable("id") String id) {
        Object result = vouchersService.getDetailVoucher(id);
        if (result instanceof ErrorDTO){
            return new ResponseEntity<>(result, ((ErrorDTO) result).getHttpStatus());
        }
        return new ResponseEntity<>(result, HttpStatus.OK);
    }

    @PostMapping(value = "/api/admin/voucher")
    public ResponseEntity<Object> addVoucher(@RequestBody VoucherRequest voucherRequest) {
        Object result = vouchersService.addVoucher(voucherRequest);
        if (result instanceof ErrorDTO){
            return new ResponseEntity<>(result, ((ErrorDTO) result).getHttpStatus());
        }
        return new ResponseEntity<>(result, HttpStatus.OK);
    }

    @PutMapping("/api/admin/voucher")
    public ResponseEntity<Object> updateVoucher(@RequestBody VoucherRequest voucherRequest) {
        Object result = vouchersService.updateVoucher(voucherRequest);
        if (result instanceof ErrorDTO){
            return new ResponseEntity<>(result, ((ErrorDTO) result).getHttpStatus());
        }
        return new ResponseEntity<>(result, HttpStatus.OK);
    }

    @DeleteMapping(value = "/api/admin/voucher/id={id}")
    public ResponseEntity<Object> deleteVoucher(@PathVariable("id") String id) {
        Object result = vouchersService.deleteVoucher(id);
        if (result instanceof ErrorDTO){
            return new ResponseEntity<>(result, ((ErrorDTO) result).getHttpStatus());
        }
        return new ResponseEntity<>(result, HttpStatus.OK);
    }

    @PostMapping(value = "/api/customer/verify/voucher/id={id}")
    public ResponseEntity<Object> verifyVoucher(@PathVariable("id") String id, @RequestParam String idBill) {
        MessageResponse result = vouchersService.verifyVoucher(id, idBill);
        return new ResponseEntity<>(result, result.getHttpStatus());
    }

    @GetMapping(value = "/api/customer/voucher/idCustomer={id}")
    public ResponseEntity<Object> getCustomerVoucher(@PathVariable("id") String id) {
        List<CustomerVouchersDTO> customerVouchersDTOS = vouchersService.getVoucherByCustomer(id);
        return new ResponseEntity<>(customerVouchersDTOS, HttpStatus.OK);
    }

    @PostMapping(value = "/api/admin/send/voucher")
    public ResponseEntity<Object> sendVoucher(@RequestBody SendVoucherRequest sendVoucherRequest) {
        Object result = vouchersService.sendVoucher(sendVoucherRequest);
        if (result instanceof ErrorDTO){
            return new ResponseEntity<>(result, ((ErrorDTO) result).getHttpStatus());
        }
        return new ResponseEntity<>(result, HttpStatus.OK);
    }

    @GetMapping("/api/admin/type-send-voucher/")
    public ResponseEntity<?> getTypeSendVoucher() {
        return ResponseEntity.ok(TypeSendVoucher.values());
    }

    @GetMapping("/api/admin/status/voucher")
    public ResponseEntity<?> getStatusVoucher() {
        return ResponseEntity.ok(VoucherStatus.values());
    }
}
