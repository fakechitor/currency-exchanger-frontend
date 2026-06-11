package com.fakechitor.currencyexchangerbackend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@Entity
@Table(name = "currencies")
public class Currency {

    @Id
    @Column(length = 10)
    private String code;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, precision = 10, scale = 4)
    private BigDecimal buyRate;

    @Column(nullable = false, precision = 10, scale = 4)
    private BigDecimal sellRate;

    @Column(nullable = false)
    private LocalDateTime updatedAt;
}
