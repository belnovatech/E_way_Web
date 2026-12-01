import React, { useState, useEffect } from 'react';
import { AdminReservation } from '../../types/admin';
import { AdminDataTable, Column } from '../../components/AdminDataTable/AdminDataTable';
import { adminService } from '../../services/adminService';
import './AdminReservations.css';

export const AdminReservations: React.FC = () => {
  const [reservations, setReservations] = useState<AdminReservation[]>([]);
  const [filtered, setFiltered] = useState<AdminReservation[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadReservations();
  }, []);

  const loadReservations = async () => {
    setIsLoading(true);
    try {
      const res = await adminService.getReservations();
      const list: AdminReservation[] = Array.isArray(res)
        ? res.map((r: any) => ({
          id: String(r.id || r.reservationNumber),
          reservationNumber: r.reservationNumber || `RES-${r.id}`,
          userName: r.userName || r.customerName || 'EV Driver',
          userPhone: r.userPhone || r.customerPhone || 'N/A',
          stationName: r.stationName || r.station?.name || 'Charging Hub',
          pointCode: r.pointCode || r.chargerCode || r.chargerId || 'EVSE-01',
          vehiclePlate: r.vehiclePlate || r.licensePlate || 'N/A',
          scheduledStartTime: r.scheduledStartTime || r.startTime || r.date || 'Scheduled',
          durationMinutes: Number(r.durationMinutes) || 30,
          slotFeeINR: Number(r.slotFeeINR) || 50,
          status: (r.status || 'Confirmed') as any,
          createdAt: r.createdAt || 'Recent',
        }))
        : [];
      setReservations(list);
      setFiltered(list);
    } catch {
      setReservations([]);
      setFiltered([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (term: string) => {
    const q = term.toLowerCase();
    setFiltered(
      reservations.filter(
        (r) =>
          (r.reservationNumber || r.id).toLowerCase().includes(q) ||
          (r.userName || r.customerName || '').toLowerCase().includes(q) ||
          r.stationName.toLowerCase().includes(q) ||
          (r.pointCode || r.chargerId || '').toLowerCase().includes(q) ||
          r.vehiclePlate.toLowerCase().includes(q)
      )
    );
  };

  const columns: Column<AdminReservation>[] = [
    {
      key: 'reservationNumber',
      header: 'Booking ID',
      render: (r) => <span className="pg-admin-res__code">{r.reservationNumber || r.id}</span>,
      width: '140px',
    },
    {
      key: 'userName',
      header: 'Customer',
      render: (r) => (
        <div>
          <div className="pg-admin-res__user">{r.userName || r.customerName}</div>
          <span className="pg-admin-res__phone">{r.userPhone || r.customerPhone}</span>
        </div>
      ),
    },
    {
      key: 'stationName',
      header: 'Station & Slot',
      render: (r) => (
        <div>
          <div className="pg-admin-res__station">{r.stationName}</div>
          <span className="pg-admin-res__slot">{r.pointCode || r.chargerId}</span>
        </div>
      ),
    },
    {
      key: 'vehiclePlate',
      header: 'Vehicle',
      render: (r) => <span className="pg-admin-res__plate">{r.vehiclePlate}</span>,
    },
    {
      key: 'scheduledStartTime',
      header: 'Time & Duration',
      render: (r) => (
        <div>
          <div>{r.scheduledStartTime}</div>
          <span className="pg-admin-res__duration">{r.durationMinutes} mins slot</span>
        </div>
      ),
    },
    {
      key: 'slotFeeINR',
      header: 'Fee',
      render: (r) => <span className="pg-admin-res__fee">₹{r.slotFeeINR}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => (
        <span className={`pg-admin-res__badge pg-admin-res__badge--${r.status.toLowerCase()}`}>
          ● {r.status}
        </span>
      ),
    },
  ];

  return (
    <div className="pg-admin-res">
      <div className="pg-admin-res__header">
        <div>
          <h1 className="pg-admin-res__title">Slot Reservations ({reservations.length} Active)</h1>
          <p className="pg-admin-res__subtitle">
            Manage advance driver bookings, hold timers, and slot occupancy
          </p>
        </div>
      </div>

      <AdminDataTable
        columns={columns}
        data={filtered}
        keyExtractor={(r) => r.id}
        isLoading={isLoading}
        searchPlaceholder="Search reservation ID, driver, vehicle plate..."
        onSearch={handleSearch}
        pagination={{ pageSize: 8 }}
      />
    </div>
  );
};
export default AdminReservations;
