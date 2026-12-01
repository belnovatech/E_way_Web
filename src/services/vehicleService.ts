import { Vehicle } from '../types/dashboard';
import { customerVehiclesService } from '../api/services/customer/customerVehiclesService';

class VehicleService {
  private activeVehicleId: string = '';

  async getUserVehicles(): Promise<Vehicle[]> {
    return customerVehiclesService.getLegacyVehicles();
  }

  async getSelectedVehicle(): Promise<Vehicle> {
    const vehicles = await this.getUserVehicles();
    const storedId = sessionStorage.getItem('vg_selected_vehicle_id') || this.activeVehicleId;
    return vehicles.find((v) => v.id === storedId) || vehicles[0];
  }

  async setSelectedVehicle(vehicleId: string): Promise<Vehicle> {
    this.activeVehicleId = vehicleId;
    sessionStorage.setItem('vg_selected_vehicle_id', vehicleId);
    return this.getSelectedVehicle();
  }
}

export const vehicleService = new VehicleService();
