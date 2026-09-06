import React, { useState, useEffect } from 'react';
import { Truck, MapPin, Package, CheckCircle, Navigation, ShieldCheck, DollarSign, Plus, ToggleLeft, ToggleRight, Phone, AlertCircle } from 'lucide-react';
import { api } from '../services/api';
import { translations } from '../translations';

export default function TransporterDashboard({ user, onRequireAuth = null, language = 'en', t: propT }) {
  const [activeTab, setActiveTab] = useState('loads'); // 'loads', 'trips', 'fleet'
  const [availableLoads, setAvailableLoads] = useState([]);
  const [myTrips, setMyTrips] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  
  // New Vehicle Modal
  const [showVehicleModal, setShowVehicleModal] = useState(false);
  const [newVehicleNumber, setNewVehicleNumber] = useState('');
  const [newVehicleType, setNewVehicleType] = useState('Mini Truck (1.5 Ton)');
  const [newVehicleCapacity, setNewVehicleCapacity] = useState('1.5');

  const t = propT || translations[language] || translations.en;

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const loads = await api.getAvailableLoads();
      setAvailableLoads(loads || []);

      const trips = await api.getMyTrips(user?.id || 4);
      setMyTrips(trips || []);

      const vehs = await api.getTransporterVehicles(user?.id || 4);
      setVehicles(vehs || []);
    } catch (err) {
      console.error("Failed to load transporter data:", err);
    }
  };

  const handleClaimLoad = async (orderId) => {
    if (!user) {
      if (onRequireAuth) onRequireAuth("Sign in or register as a Transporter to accept freight loads.");
      return;
    }
    try {
      await api.acceptLoad(orderId, user?.id || 4);
      alert(t?.transporter?.tripClaimedAlert || "Trip accepted! You are assigned to transport this shipment.");
      setActiveTab('trips');
      loadData();
    } catch (err) {
      alert("Failed to claim freight trip.");
    }
  };

  const handleToggleAvailability = async (vehicleId) => {
    if (!user) {
      if (onRequireAuth) onRequireAuth("Sign in or register to manage fleet availability.");
      return;
    }
    try {
      await api.toggleVehicleAvailability(vehicleId);
      loadData();
    } catch (err) {
      alert("Failed to update vehicle status.");
    }
  };

  const handleAddVehicle = async (e) => {
    e.preventDefault();
    if (!user) {
      if (onRequireAuth) onRequireAuth("Sign in or register as a Transporter to register vehicles.");
      setShowVehicleModal(false);
      return;
    }
    if (!newVehicleNumber) {
      alert("Please enter vehicle registration number (e.g., MH-12-DE-1234)");
      return;
    }
    try {
      await api.addTransporterVehicle({
        transporter_id: user?.id || 4,
        vehicle_number: newVehicleNumber.trim().toUpperCase(),
        vehicle_type: newVehicleType,
        capacity_tons: parseFloat(newVehicleCapacity) || 1.5
      });
      alert("Vehicle registered successfully with verified RC status!");
      setShowVehicleModal(false);
      setNewVehicleNumber('');
      loadData();
    } catch (err) {
      alert("Failed to register vehicle.");
    }
  };

  const handleUpdateStatus = async (orderId, newStatus) => {
    if (!user) {
      if (onRequireAuth) onRequireAuth("Sign in or register to update trip delivery milestones.");
      return;
    }
    if (newStatus === 'DELIVERED') {
      const enteredOtp = window.prompt("Enter 4-Digit Recipient Delivery OTP to confirm handover and release escrow funds:");
      if (!enteredOtp) {
        alert("Delivery confirmation cancelled. Valid recipient OTP is strictly required to release escrow.");
        return;
      }
      try {
        await api.updateTripStatus(orderId, newStatus, enteredOtp.trim());
        alert("Delivery verified with OTP! Escrow payment successfully released to Farmer & Transporter.");
        loadData();
      } catch (err) {
        alert("Invalid Delivery Verification OTP! Handover cannot be confirmed without the buyer's authentic OTP.");
      }
      return;
    }

    try {
      await api.updateTripStatus(orderId, newStatus);
      alert(t?.transporter?.milestoneUpdatedAlert || `Trip milestone updated: ${newStatus}`);
      loadData();
    } catch (err) {
      alert("Failed to update shipment status.");
    }
  };

  return (
    <div style={{ maxWidth: '1360px', margin: '0 auto', padding: '24px 20px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* 1. Transporter Profile & Vehicle Specs */}
      <div className="card" style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h1 style={{ fontSize: '1.35rem', fontWeight: 800, margin: 0 }}>
              {user?.name || 'Sanjay Shinde (Shinde Roadlines)'}
            </h1>
            <span className="badge badge-green"><ShieldCheck size={14} /> {t?.transporter?.verifiedCarrier || "Commercial Carrier Verified"}</span>
          </div>
          <div style={{ color: '#64748b', fontSize: '0.85rem', marginTop: '4px' }}>
            {t?.transporter?.vehicleSpecs || "Mini Truck 1.5 Ton • GPS Connected"} • {user?.village_or_city || 'Hadapsar, Pune'} • Service Radius: 300 KM
          </div>
        </div>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', padding: '10px 18px', borderRadius: '10px', textAlign: 'center' }}>
            <div style={{ fontSize: '0.75rem', color: '#166534', fontWeight: 700 }}>{t?.transporter?.totalEarnings || "Total Freight Earnings"}</div>
            <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#15803d' }}>₹48,600</div>
          </div>
          <button 
            className="btn btn-primary"
            onClick={() => setShowVehicleModal(true)}
            style={{ padding: '9px 16px', fontSize: '0.85rem' }}
          >
            <Plus size={16} /> Add Vehicle
          </button>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px' }}>
        <button
          onClick={() => setActiveTab('loads')}
          style={{
            padding: '8px 18px',
            borderRadius: '20px',
            fontWeight: 700,
            fontSize: '0.88rem',
            border: 'none',
            cursor: 'pointer',
            background: activeTab === 'loads' ? '#16a34a' : '#f1f5f9',
            color: activeTab === 'loads' ? '#fff' : '#475569'
          }}
        >
          📦 {t?.transporter?.availableLoads || "Available Loads Pool"} ({availableLoads.length})
        </button>
        <button
          onClick={() => setActiveTab('trips')}
          style={{
            padding: '8px 18px',
            borderRadius: '20px',
            fontWeight: 700,
            fontSize: '0.88rem',
            border: 'none',
            cursor: 'pointer',
            background: activeTab === 'trips' ? '#16a34a' : '#f1f5f9',
            color: activeTab === 'trips' ? '#fff' : '#475569'
          }}
        >
          🚚 {t?.transporter?.myTrips || "Active Shipments"} ({myTrips.length})
        </button>
        <button
          onClick={() => setActiveTab('fleet')}
          style={{
            padding: '8px 18px',
            borderRadius: '20px',
            fontWeight: 700,
            fontSize: '0.88rem',
            border: 'none',
            cursor: 'pointer',
            background: activeTab === 'fleet' ? '#16a34a' : '#f1f5f9',
            color: activeTab === 'fleet' ? '#fff' : '#475569'
          }}
        >
          🚛 Fleet & Vehicles ({vehicles.length})
        </button>
      </div>

      {/* TAB 1: Available Freight Load Pool */}
      {activeTab === 'loads' && (
        <div className="card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
                <Package size={20} color="#16a34a" />
                <span>{t?.transporter?.availableLoads || "Available Farm Pickup Loads (Nearby Hubs)"}</span>
              </h2>
              <div style={{ fontSize: '0.82rem', color: '#64748b', marginTop: '2px' }}>
                Instant booking from farmers & buyers with verified escrow guarantee
              </div>
            </div>
            <span className="badge badge-blue">{language === 'mr' ? 'थेट उपलब्ध भाडे' : (language === 'hi' ? 'लाइव ढुलाई पूल' : 'Live Logistics Pool')}</span>
          </div>

          {availableLoads.length === 0 ? (
            <div style={{ color: '#64748b', textAlign: 'center', padding: '36px', background: '#f8fafc', borderRadius: '12px', border: '1px dashed #cbd5e1' }}>
              {t?.common?.noData || "All current orders have assigned transporters. New loads appear automatically as farmers and buyers confirm deals."}
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '16px' }}>
              {availableLoads.map((load) => (
                <div key={load.order_id} className="card" style={{ padding: '18px', background: '#f8fafc', borderLeft: '4px solid #d97706', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <h3 style={{ fontSize: '1.05rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
                        Order #{load.order_id}: {load.quantity_kg} {t?.common?.kg || 'KG'} {load.crop_name}
                      </h3>
                      <span className="badge badge-amber" style={{ fontSize: '0.72rem' }}>Ready for Pickup</span>
                    </div>

                    <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <div style={{ fontSize: '0.85rem', color: '#475569' }}>
                        📍 <strong>Pickup:</strong> {load.pickup_location}
                      </div>
                      <div style={{ fontSize: '0.85rem', color: '#475569' }}>
                        🏁 <strong>Drop:</strong> {load.drop_location}
                      </div>
                    </div>

                    <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '8px 12px', margin: '12px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Estimated Distance</span>
                        <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0f172a' }}>{load.distance_km} KM</div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Guaranteed Freight</span>
                        <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#16a34a' }}>₹{load.freight_fare}</div>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
                    <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={() => handleClaimLoad(load.order_id)}>
                      <Truck size={16} /> {t?.transporter?.claimTrip || "Accept Freight Trip"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: My Active Trips & Milestone Progression */}
      {activeTab === 'trips' && (
        <div className="card" style={{ padding: '24px' }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '16px' }}>
            🚚 {t?.transporter?.myTrips || "Active Carrier Shipments"}
          </h2>

          {myTrips.length === 0 ? (
            <div style={{ color: '#64748b', textAlign: 'center', padding: '36px', background: '#f8fafc', borderRadius: '12px', border: '1px dashed #cbd5e1' }}>
              {t?.common?.noData || "No active shipments currently. Accept loads above to start trips."}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {myTrips.map((trip) => (
                <div key={trip.trip_id} className="card" style={{ padding: '20px', borderLeft: '4px solid #16a34a', background: '#f8fafc' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
                    <div>
                      <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
                        Trip #{trip.trip_id} (Order #{trip.order_id}): {trip.quantity_kg} {t?.common?.kg || 'KG'} {trip.crop_name}
                      </h3>
                      <div style={{ fontSize: '0.88rem', color: '#475569', marginTop: '6px' }}>
                        From <strong>{trip.pickup_address}</strong> ➔ <strong>{trip.drop_address}</strong>
                      </div>
                      <div style={{ fontSize: '0.85rem', color: '#15803d', fontWeight: 700, marginTop: '4px' }}>
                        {t?.transporter?.fare || "Freight Payout"}: ₹{trip.freight_fare} • Distance: {trip.distance_km} KM
                      </div>
                    </div>

                    <span className="badge badge-green">
                      {t?.common?.status || "Current"}: {trip.current_status}
                    </span>
                  </div>

                  {/* Milestone Progression Buttons */}
                  <div style={{ marginTop: '16px', borderTop: '1px solid #e2e8f0', paddingTop: '14px' }}>
                    <div style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: '8px', fontWeight: 700 }}>
                      {t?.transporter?.updateStatus || "Advance Shipment Milestone"}:
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {[
                        { status: 'PICKED_UP', label: t?.transporter?.milestones?.pickedUp || '1. Cargo Loaded at Farm' },
                        { status: 'IN_TRANSIT', label: t?.transporter?.milestones?.inTransit || '2. In Transit on Highway' },
                        { status: 'ARRIVED', label: t?.transporter?.milestones?.arrived || '3. Arrived at Destination Hub' },
                        { status: 'DELIVERED', label: t?.transporter?.milestones?.delivered || '4. Delivered to Buyer (Verify OTP)' }
                      ].map((m) => (
                        <button
                          key={m.status}
                          className={trip.current_status === m.status ? 'btn btn-primary' : 'btn btn-secondary'}
                          style={{ padding: '8px 14px', fontSize: '0.82rem' }}
                          onClick={() => handleUpdateStatus(trip.order_id, m.status)}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>

                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Fleet & Vehicles */}
      {activeTab === 'fleet' && (
        <div className="card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
                🚛 Registered Commercial Vehicle Fleet
              </h2>
              <div style={{ fontSize: '0.82rem', color: '#64748b', marginTop: '2px' }}>
                Manage transport trucks, pickup vans, capacity, and active dispatch availability
              </div>
            </div>
            <button 
              className="btn btn-primary"
              onClick={() => setShowVehicleModal(true)}
              style={{ padding: '8px 14px', fontSize: '0.82rem' }}
            >
              <Plus size={14} /> Register New Truck
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
            {vehicles.map((v) => (
              <div key={v.id} className="card" style={{ padding: '18px', borderLeft: `4px solid ${v.is_available ? '#16a34a' : '#94a3b8'}`, background: '#f8fafc' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
                      {v.vehicle_number}
                    </h3>
                    <div style={{ fontSize: '0.82rem', color: '#64748b', marginTop: '2px' }}>
                      {v.vehicle_type}
                    </div>
                  </div>
                  <span className={`badge ${v.is_available ? 'badge-green' : 'badge-gray'}`}>
                    {v.is_available ? 'Available' : 'On Trip'}
                  </span>
                </div>

                <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '10px', margin: '14px 0', display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                  <div>
                    <span style={{ color: '#64748b' }}>Payload Capacity:</span>
                    <strong style={{ display: 'block', color: '#0f172a', fontSize: '0.9rem' }}>{v.capacity_tons} Tons</strong>
                  </div>
                  <div>
                    <span style={{ color: '#64748b' }}>RC Verification:</span>
                    <strong style={{ display: 'block', color: '#16a34a', fontSize: '0.9rem' }}>Verified ✓</strong>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
                  <button 
                    onClick={() => handleToggleAvailability(v.id)}
                    className="btn btn-secondary" 
                    style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                  >
                    {v.is_available ? 'Set as Busy / On Trip' : 'Mark as Ready for Pickup'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal: Add Vehicle */}
      {showVehicleModal && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(15, 23, 42, 0.65)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px'
        }}>
          <div className="card" style={{ maxWidth: '460px', width: '100%', padding: '24px', background: '#fff', borderRadius: '12px' }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 800, margin: '0 0 6px', color: '#0f172a' }}>
              Register Commercial Vehicle
            </h2>
            <p style={{ fontSize: '0.82rem', color: '#64748b', margin: '0 0 16px' }}>
              Add a vehicle to your commercial fleet for APMC farm-to-mandi logistics.
            </p>

            <form onSubmit={handleAddVehicle} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Vehicle Registration Number
                </label>
                <input
                  type="text"
                  placeholder="e.g. MH-12-PQ-4521"
                  value={newVehicleNumber}
                  onChange={(e) => setNewVehicleNumber(e.target.value)}
                  style={{ width: '100%', padding: '9px 12px', border: '1px solid #cbd5e1', borderRadius: '6px' }}
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Vehicle Category
                </label>
                <select
                  value={newVehicleType}
                  onChange={(e) => setNewVehicleType(e.target.value)}
                  style={{ width: '100%', padding: '9px 12px', border: '1px solid #cbd5e1', borderRadius: '6px' }}
                >
                  <option value="Mini Truck (1.5 Ton)">Mini Truck (Tata Ace / 1.5 Ton)</option>
                  <option value="Pickup Van (2.5 Ton)">Pickup Van (Bolero Maxi / 2.5 Ton)</option>
                  <option value="Medium Truck (5 Ton)">Medium Hauler (Eicher / 5 Ton)</option>
                  <option value="Heavy Truck (10+ Ton)">Heavy Carrier (10+ Ton)</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Maximum Payload Capacity (Tons)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={newVehicleCapacity}
                  onChange={(e) => setNewVehicleCapacity(e.target.value)}
                  style={{ width: '100%', padding: '9px 12px', border: '1px solid #cbd5e1', borderRadius: '6px' }}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px' }}>
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={() => setShowVehicleModal(false)}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary"
                >
                  Register Vehicle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
