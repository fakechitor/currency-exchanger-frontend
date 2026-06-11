package com.fakechitor.currencyexchangerbackend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@Entity
@Table(name = "rate_history")
public class RateHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "currency_code", nullable = false)
    private Currency currency;

    @Column(nullable = false, precision = 10, scale = 4)
    private BigDecimal buyRate;

    @Column(nullable = false, precision = 10, scale = 4)
    private BigDecimal sellRate;

    @Column(nullable = false)
    private LocalDateTime changedAt;
}
