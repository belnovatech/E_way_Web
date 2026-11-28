import React, { useState, useEffect } from 'react';
import { NearbyStationItem } from '../NearbyStations/NearbyStations';
import { customerService } from '../../../../../services/customerService';
import { stationService, ChargingPoint } from '../../../../../services/stationService';
import { CustomerVehicle } from '../../../../../types/customer';
import './ReserveModal.css';

interface ReserveModalProps {
  station: NearbyStationItem | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const ReserveModal: React.FC<ReserveModalProps> = ({
  station,
  onClose,
  onSuccess,
}) => {
  const [date, setDate] = useState<string>('Today');
  const [timeSlot, setTimeSlot] = useState<string>('14:00');
  const [chargers, setChargers] = useState<ChargingPoint[]>([]);
  const [selectedChargerId, setSelectedChargerId] = useState<string>('');
  const [vehicles, setVehicles] = useState<CustomerVehicle[]>([]);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (!station) return;
    setError('');
    Promise.all([
      stationService.getChargersByStationId(station.id).catch(() => []),
      customerService.getVehicles().catch(() => []),
    ]).then(([chList, vehList]) => {
      setChargers(chList);
      const firstAvail = chList.find((c) => c.status === 'available') || chList[0];
      setSelectedChargerId(firstAvail ? (firstAvail.code || firstAvail.id) : '');
      setVehicles(vehList);
      const defVeh = vehList.find((v) => v.isDefault) || vehList[0];
      setSelectedVehicleId(defVeh ? defVeh.id : '');
    });
  }, [station]);

  if (!station) return null;

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChargerId) {
      setError('No available charger selected at this station.');
      return;
    }
    if (!selectedVehicleId) {
      setError('Please add a vehicle first in My Vehicles.');
      return;
    }

    setIsSubmitting(true);
    setError('');

    const targetDate =
      date === 'Today'
        ? new Date().toISOString().split('T')[0]
        : new Date(Date.now() + 86400000).toISOString().split('T')[0];

    const chosenCharger = chargers.find((c) => (c.code || c.id) === selectedChargerId);

    try {
      await customerService.createReservation({
        stationId: station.id,
        stationName: station.name,
        city: station.city,
        chargerId: selectedChargerId,
        chargerType: chosenCharger
          ? `${chosenCharger.powerKw} kW ${chosenCharger.connector}`
          : `${station.powerKw} kW CCS2`,
        powerKw: chosenCharger?.powerKw || station.powerKw,
        vehicleId: Number(selectedVehicleId),
        date: targetDate,
        timeSlot,
        startTime: timeSlot,
        durationMinutes: 30,
        ratePerKWh: chosenCharger?.currentRateINR || station.ratePerKWh,
      });

      onSuccess();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to reserve slot. Please try another time.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const slots = [
    { value: '10:00', label: '10:00 AM - 10:30 AM' },
    { value: '11:30', label: '11:30 AM - 12:00 PM' },
    { value: '14:00', label: '02:00 PM - 02:30 PM' },
    { value: '16:00', label: '04:00 PM - 04:30 PM' },
    { value: '18:30', label: '06:30 PM - 07:00 PM' },
  ];

  return (
    <div className="pg-rmodal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="pg-rmodal" onClick={(e) => e.stopPropagation()}>
        <div className="pg-rmodal__header">
          <div>
            <span className="pg-rmodal__tag">INSTANT RESERVATION</span>
            <h2 className="pg-rmodal__title">{station.name}</h2>
            <p className="pg-rmodal__sub">
              Guaranteed plug availability for your vehicle.
            </p>
          </div>
          <button
            type="button"
            className="pg-rmodal__close"
            onClick={onClose}
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleConfirm} className="pg-rmodal__form">
          {error && <div className="pg-rmodal__error">{error}</div>}

          <div className="pg-rmodal__field">
            <label>Select Date</label>
            <div className="pg-rmodal__chips">
              {['Today', 'Tomorrow'].map((d) => (
                <button
                  key={d}
                  type="button"
                  className={`pg-rmodal__chip ${date === d ? 'pg-rmodal__chip--active' : ''}`}
                  onClick={() => setDate(d)}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div className="pg-rmodal__field">
            <label>Select Time Slot (30 Mins Guaranteed)</label>
            <select
              value={timeSlot}
              onChange={(e) => setTimeSlot(e.target.value)}
              className="pg-rmodal__select"
            >
              {slots.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <div className="pg-rmodal__field">
            <label>Select Charger Connector</label>
            <select
              value={selectedChargerId}
              onChange={(e) => setSelectedChargerId(e.target.value)}
              className="pg-rmodal__select"
            >
              {chargers.length === 0 ? (
                <option value="">Loading chargers...</option>
              ) : (
                chargers.map((ch) => (
                  <option
                    key={ch.id}
                    value={ch.code || ch.id}
                    disabled={ch.status !== 'available'}
                  >
                    {ch.name} · {ch.powerKw} kW {ch.connector} ({ch.status})
                  </option>
                ))
              )}
            </select>
          </div>

          {vehicles.length > 0 && (
            <div className="pg-rmodal__field">
              <label>Select Vehicle</label>
              <select
                value={selectedVehicleId}
                onChange={(e) => setSelectedVehicleId(e.target.value)}
                className="pg-rmodal__select"
              >
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name} ({v.licensePlate})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="pg-rmodal__summary-card">
            <div className="pg-rmodal__summary-row">
              <span>Station Rate</span>
              <strong>₹{station.ratePerKWh}/kWh</strong>
            </div>
            <div className="pg-rmodal__summary-row">
              <span>Reservation Holding Fee</span>
              <strong className="pg-rmodal__free-tag">₹0 (Included in Wallet)</strong>
            </div>
          </div>

          <div className="pg-rmodal__footer">
            <button
              type="button"
              className="pg-rmodal__cancel"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="pg-rmodal__submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Confirming...' : 'Confirm Reservation'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
