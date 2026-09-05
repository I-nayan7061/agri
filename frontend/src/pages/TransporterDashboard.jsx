import React, { useState, useEffect } from 'react';
import { Truck, MapPin, Package, CheckCircle, Navigation, ShieldCheck, DollarSign } from 'lucide-react';
import { api } from '../services/api';
import { translations } from '../translations';

export default function TransporterDashboard({ user, language = 'en', t: propT }) {
  const [availableLoads, setAvailableLoads] = useState([]);
  const [myTrips, setMyTrips] = useState([]);

  const t = propT || translations[language] || translations.en;

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const loads = await api.getAvailableLoads();
    setAvailableLoads(loads);

    const trips = await api.getMyTrips(user?.id || 4);
    setMyTrips(trips);
  };

  const handleClaimLoad = async (orderId) => {
    await api.acceptLoad(orderId, user?.id || 4);
    alert(t?.transporter?.tripClaimedAlert || "Trip accepted! You are assigned to transport this shipment.");
    loadData();
  };

  const handleUpdateStatus = async (orderId, newStatus) => {
    if (newStatus === 'DELIVERED') {
      const enteredOtp = window.prompt("Enter 4-Digit Recipient Delivery OTP to confirm handover and release escrow funds:");
      if (!enteredOtp) {
        alert("Delivery confirmation cancelled. Valid recipient OTP is strictly required to release escrow.");
        return;
      }
      try {
        await api.updateTripStatus(orderId, newStatus, enteredOtp.trim());
        alert("✓ Delivery verified with OTP! Escrow payment successfully released to Farmer & Transporter.");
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

        <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', padding: '10px 18px', borderRadius: '10px', textAlign: 'center' }}>
          <div style={{ fontSize: '0.75rem', color: '#166534', fontWeight: 700 }}>{t?.transporter?.totalEarnings || "Total Freight Earnings"}</div>
          <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#15803d' }}>₹48,600</div>
        </div>
      </div>

      {/* 2. Available Freight Load Pool */}
      <div className="card" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
            <Package size={20} color="#16a34a" />
            <span>{t?.transporter?.availableLoads || "Available Farm Pickup Loads (Nearby Hubs)"}</span>
          </h2>
          <span className="badge badge-blue">{language === 'mr' ? 'थेट उपलब्ध भाडे' : (language === 'hi' ? 'लाइव ढुलाई पूल' : 'Live Logistics Pool')}</span>
        </div>

        {availableLoads.length === 0 ? (
          <div style={{ color: '#64748b', textAlign: 'center', padding: '24px' }}>
            {t?.common?.noData || "All current orders have assigned transporters. New loads appear automatically as farmers and buyers confirm deals."}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '16px' }}>
            {availableLoads.map((load) => (
              <div key={load.order_id} className="card" style={{ padding: '18px', background: '#f8fafc', borderLeft: '4px solid #d97706' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 800, margin: 0, color: '#0f172a' }}>
                      Order #{load.order_id}: {load.quantity_kg} {t?.common?.kg || 'KG'} {load.crop_name}
                    </h3>
                    <div style={{ fontSize: '0.85rem', color: '#475569', marginTop: '6px' }}>
                      📍 <strong>Pickup:</strong> {load.pickup_location}
                    </div>
                    <div style={{ fontSize: '0.85rem', color: '#475569', marginTop: '2px' }}>
                      🏁 <strong>Drop:</strong> {load.drop_location}
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#16a34a' }}>
                      ₹{load.freight_fare}
                    </div>
                    <span style={{ fontSize: '0.75rem', color: '#64748b' }}>{load.distance_km} KM</span>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '14px' }}>
                  <button className="btn btn-primary" onClick={() => handleClaimLoad(load.order_id)}>
                    <Truck size={16} /> {t?.transporter?.claimTrip || "Accept Freight Trip"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 3. My Active Trips & Milestone Progression */}
      <div className="card" style={{ padding: '24px' }}>
        <h2 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '16px' }}>
          🚚 {t?.transporter?.myTrips || "Active Carrier Shipments"}
        </h2>

        {myTrips.length === 0 ? (
          <div style={{ color: '#64748b', textAlign: 'center', padding: '24px' }}>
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
                      { status: 'DELIVERED', label: t?.transporter?.milestones?.delivered || '4. Delivered to Buyer' }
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

    </div>
  );
}
