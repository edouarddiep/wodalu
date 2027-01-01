package com.wodalu.box;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "box_settings")
public class BoxSettings {

    @Id
    private Short id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String timezone;

    @Column(name = "booking_open_days", nullable = false)
    private int bookingOpenDays;

    @Column(name = "cancellation_hours", nullable = false)
    private int cancellationHours;

    @Column(name = "accent_color", nullable = false, length = 7)
    private String accentColor;

    @Column(name = "default_capacity", nullable = false)
    private int defaultCapacity;

    @Column(name = "waitlist_enabled", nullable = false)
    private boolean waitlistEnabled;

    protected BoxSettings() {
    }

    public Short getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getTimezone() {
        return timezone;
    }

    public void setTimezone(String timezone) {
        this.timezone = timezone;
    }

    public int getBookingOpenDays() {
        return bookingOpenDays;
    }

    public void setBookingOpenDays(int bookingOpenDays) {
        this.bookingOpenDays = bookingOpenDays;
    }

    public int getCancellationHours() {
        return cancellationHours;
    }

    public void setCancellationHours(int cancellationHours) {
        this.cancellationHours = cancellationHours;
    }

    public String getAccentColor() {
        return accentColor;
    }

    public void setAccentColor(String accentColor) {
        this.accentColor = accentColor;
    }

    public int getDefaultCapacity() {
        return defaultCapacity;
    }

    public void setDefaultCapacity(int defaultCapacity) {
        this.defaultCapacity = defaultCapacity;
    }

    public boolean isWaitlistEnabled() {
        return waitlistEnabled;
    }

    public void setWaitlistEnabled(boolean waitlistEnabled) {
        this.waitlistEnabled = waitlistEnabled;
    }
}
