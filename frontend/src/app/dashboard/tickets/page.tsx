"use client";

import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { useNotify } from "@/components/ui/notifications";
import { api, API_ENDPOINTS } from "@/lib/api";

type Ticket = {
  id: number;
  customer_id: number;
  customer_name: string;
  customer_area: string;
  issue_type: string;
  description: string;
  status: string;
  assigned_worker_id: number | null;
  worker_name: string;
  created_at: string;
};

export default function TicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const notify = useNotify();

  // Modals Data
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formData, setFormData] = useState({
    customer_id: "",
    issue_type: "Internet Down",
    description: "",
  });

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const response = await api.get<Ticket[]>(API_ENDPOINTS.TICKETS.LIST);

      if (response.data) {
        setTickets(response.data);
      } else if (response.error) {
        notify.error("Error", "Failed to load tickets");
      }
    } catch (error) {
      notify.error("Error", "Failed to load tickets");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await api.post(API_ENDPOINTS.TICKETS.CREATE, {
        customer_id: parseInt(formData.customer_id),
        issue_type: formData.issue_type,
        description: formData.description
      });

      if (response.data) {
        notify.success("Success", "Ticket created successfully");
        setShowCreateModal(false);
        fetchTickets();
      } else if (response.error) {
        notify.error("Error", response.error);
      }
    } catch (error: any) {
      notify.error("Error", error.message || "Please verify the Customer ID is correct");
    }
  };

  const updateStatus = async (ticketId: number, newStatus: string) => {
    try {
      const response = await api.patch(API_ENDPOINTS.TICKETS.UPDATE(ticketId), {
        status: newStatus
      });

      if (response.data) {
        notify.success("Success", "Ticket status updated");
        fetchTickets();
      } else if (response.error) {
        notify.error("Error", response.error);
      }
    } catch (error: any) {
      notify.error("Error", error.message || "Failed to update ticket status");
    }
  };

  return (
    <DashboardLayout allowedRoles={["admin", "owner", "senior_worker", "worker"]}>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-black">Support Tickets</h1>
          <p className="text-black mt-1">Manage field operations and customer complaints.</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="bg-black text-white px-4 py-2 rounded-lg hover:bg-gray-900 transition"
        >
          + Open Ticket
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Kanban Columns */}
        {["Open", "In Progress", "Resolved"].map((status) => (
          <div key={status} className="bg-white/40 rounded-xl p-4 min-h-[500px] border border-gray-200">
            <h2 className="font-bold text-black mb-4 flex justify-between items-center">
              {status}
              <span className="bg-gray-200 text-gray-800 px-2 py-0.5 rounded-full text-xs">
                {tickets.filter(t => t.status === status).length}
              </span>
            </h2>
            
            <div className="space-y-4">
              {tickets.filter(t => t.status === status).map(ticket => (
                <div key={ticket.id} className="bg-white/60 backdrop-blur-3xl border border-white/80 p-4 rounded-lg shadow-[0_12px_40px_rgba(0,0,0,0.05)] border border-white/80">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-bold text-black bg-white/40 px-2 py-1 rounded">
                      #{ticket.id} • {ticket.issue_type}
                    </span>
                    <span className="text-xs text-black">{ticket.created_at}</span>
                  </div>
                  <h3 className="font-bold text-black">{ticket.customer_name}</h3>
                  <p className="text-sm text-black mb-3">{ticket.customer_area}</p>
                  <p className="text-sm text-black bg-white/40 p-2 rounded mb-3">"{ticket.description}"</p>
                  
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-black">👷 {ticket.worker_name}</span>
                    
                    <div className="space-x-2">
                      {status === "Open" && (
                        <button onClick={() => updateStatus(ticket.id, "In Progress")} className="text-black hover:text-black font-bold">Start</button>
                      )}
                      {status === "In Progress" && (
                        <button onClick={() => updateStatus(ticket.id, "Resolved")} className="text-green-600 hover:text-black font-bold">Resolve</button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              {tickets.filter(t => t.status === status).length === 0 && !loading && (
                <div className="text-center text-black text-sm py-8 border-2 border-dashed border-gray-200 rounded-lg">
                  No {status.toLowerCase()} tickets
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white/60 backdrop-blur-3xl border border-white/80 p-6 rounded-xl w-full max-w-md">
            <h2 className="font-display text-xl font-bold mb-4">Open New Ticket</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Customer ID</label>
                <input
                  type="number"
                  required
                  className="w-full border rounded-lg p-2 outline-none focus:ring-2 focus:ring-black border border-gray-300 focus:border-black focus:ring-black"
                  value={formData.customer_id}
                  onChange={(e) => setFormData({ ...formData, customer_id: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Issue Type</label>
                <select
                  className="w-full border rounded-lg p-2 outline-none focus:ring-2 focus:ring-black border border-gray-300 focus:border-black focus:ring-black"
                  value={formData.issue_type}
                  onChange={(e) => setFormData({ ...formData, issue_type: e.target.value })}
                >
                  <option>Internet Down</option>
                  <option>Cable No Signal</option>
                  <option>Poor Speed</option>
                  <option>Wire Cut</option>
                  <option>Billing Issue</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  required
                  rows={3}
                  className="w-full border rounded-lg p-2 outline-none focus:ring-2 focus:ring-black border border-gray-300 focus:border-black focus:ring-black"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-gray-800 hover:bg-white/40 rounded-lg transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-900"
                >
                  Create Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
