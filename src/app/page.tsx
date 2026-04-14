'use client';

import { useEffect, useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Building2, Package, Calendar, Download, Plus, Pencil, Trash2, AlertTriangle, FileText, MapPin, Users, Clock, Tag } from 'lucide-react';
import { toast } from 'sonner';

// Types
interface Facility {
  id: string;
  controlId: string;
  name: string;
  type: string;
  capacity: number;
  location: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

interface Equipment {
  id: string;
  controlId: string;
  name: string;
  category: string;
  quantity: number;
  availableQuantity: number;
  condition: string;
  createdAt: string;
  updatedAt: string;
}

interface Booking {
  id: string;
  controlId: string;
  resourceType: string;
  resourceId: string;
  resourceName: string;
  bookedBy: string;
  purpose: string;
  date: string;
  startTime: string;
  endTime: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

// Helper function to generate auto-IDs
const generateAutoId = async (prefix: string, collectionName: string): Promise<string> => {
  try {
    const response = await fetch(`/api/${collectionName}`);
    if (!response.ok) return `${prefix}${Date.now()}`;

    const data = await response.json();
    if (!Array.isArray(data) || data.length === 0) return `${prefix}001`;

    // Find the highest numeric ID
    const maxNum = data.reduce((max: number, item: any) => {
      const match = item.id?.match(/\d+/);
      const num = match ? parseInt(match[0]) : 0;
      return num > max ? num : max;
    }, 0);

    return `${prefix}${String(maxNum + 1).padStart(3, '0')}`;
  } catch {
    return `${prefix}${Date.now()}`;
  }
};

export default function EduReserveDashboard() {
  // State for data
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);

  // Loading states
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Dialog states
  const [facilityDialog, setFacilityDialog] = useState(false);
  const [equipmentDialog, setEquipmentDialog] = useState(false);
  const [bookingDialog, setBookingDialog] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; type: string; id: string }>({ open: false, type: '', id: '' });

  // Form states
  const [editingFacility, setEditingFacility] = useState<Facility | null>(null);
  const [editingEquipment, setEditingEquipment] = useState<Equipment | null>(null);
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);

  // Low stock alerts
  const [lowStockAlerts, setLowStockAlerts] = useState<{ name: string; quantity: number }[]>([]);

  // Facility form state
  const [facilityForm, setFacilityForm] = useState({
    controlId: '',
    name: '',
    type: '',
    capacity: '',
    location: '',
    status: 'Available'
  });

  // Equipment form state
  const [equipmentForm, setEquipmentForm] = useState({
    controlId: '',
    name: '',
    category: '',
    quantity: '',
    condition: 'Good'
  });

  // Booking form state
  const [bookingForm, setBookingForm] = useState({
    controlId: '',
    resourceType: 'facility',
    resourceId: '',
    resourceName: '',
    bookedBy: '',
    purpose: '',
    date: '',
    startTime: '',
    endTime: '',
    status: 'Confirmed'
  });

  // Fetch all data
  const fetchData = async () => {
    setLoading(true);
    try {
      const [facRes, eqRes, bookRes] = await Promise.all([
        fetch('/api/facilities'),
        fetch('/api/equipment'),
        fetch('/api/bookings')
      ]);

      const [facilitiesData, equipmentData, bookingsData] = await Promise.all([
        facRes.json(),
        eqRes.json(),
        bookRes.json()
      ]);

      setFacilities(facilitiesData);
      setEquipment(equipmentData);
      setBookings(bookingsData);

      // Check for low stock alerts
      const lowStock = equipmentData
        .filter((eq: Equipment) => eq.availableQuantity <= 2)
        .map((eq: Equipment) => ({ name: eq.name, quantity: eq.availableQuantity }));
      setLowStockAlerts(lowStock);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // CRUD Operations for Facilities
  const handleSaveFacility = async () => {
    setSubmitting(true);
    try {
      if (!facilityForm.name || !facilityForm.type || !facilityForm.capacity || !facilityForm.location) {
        toast.error('Please fill in all required fields');
        setSubmitting(false);
        return;
      }

      const data = editingFacility
        ? { ...facilityForm, capacity: parseInt(facilityForm.capacity) }
        : { ...facilityForm, capacity: parseInt(facilityForm.capacity) };

      const url = editingFacility ? `/api/facilities/${editingFacility.id}` : '/api/facilities';
      const method = editingFacility ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      if (!response.ok) throw new Error('Failed to save facility');

      toast.success(editingFacility ? 'Facility updated successfully!' : 'Facility created successfully!');
      setFacilityDialog(false);
      setEditingFacility(null);
      resetFacilityForm();
      await fetchData();
    } catch (error) {
      console.error('Error saving facility:', error);
      toast.error('Failed to save facility');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditFacility = (facility: Facility) => {
    setEditingFacility(facility);
    setFacilityForm({
      controlId: facility.controlId,
      name: facility.name,
      type: facility.type,
      capacity: facility.capacity.toString(),
      location: facility.location,
      status: facility.status
    });
    setFacilityDialog(true);
  };

  const handleDeleteFacility = async (id: string) => {
    try {
      const response = await fetch(`/api/facilities/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Failed to delete facility');

      toast.success('Facility deleted successfully!');
      setDeleteDialog({ open: false, type: '', id: '' });
      await fetchData();
    } catch (error) {
      console.error('Error deleting facility:', error);
      toast.error('Failed to delete facility');
    }
  };

  const resetFacilityForm = () => {
    setFacilityForm({ controlId: '', name: '', type: '', capacity: '', location: '', status: 'Available' });
  };

  // CRUD Operations for Equipment
  const handleSaveEquipment = async () => {
    setSubmitting(true);
    try {
      if (!equipmentForm.name || !equipmentForm.category || !equipmentForm.quantity) {
        toast.error('Please fill in all required fields');
        setSubmitting(false);
        return;
      }

      const data = editingEquipment
        ? {
            ...equipmentForm,
            quantity: parseInt(equipmentForm.quantity),
            availableQuantity: editingEquipment.availableQuantity
          }
        : { ...equipmentForm, quantity: parseInt(equipmentForm.quantity) };

      const url = editingEquipment ? `/api/equipment/${editingEquipment.id}` : '/api/equipment';
      const method = editingEquipment ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      if (!response.ok) throw new Error('Failed to save equipment');

      toast.success(editingEquipment ? 'Equipment updated successfully!' : 'Equipment created successfully!');
      setEquipmentDialog(false);
      setEditingEquipment(null);
      resetEquipmentForm();
      await fetchData();
    } catch (error) {
      console.error('Error saving equipment:', error);
      toast.error('Failed to save equipment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditEquipment = (eq: Equipment) => {
    setEditingEquipment(eq);
    setEquipmentForm({
      controlId: eq.controlId,
      name: eq.name,
      category: eq.category,
      quantity: eq.quantity.toString(),
      condition: eq.condition
    });
    setEquipmentDialog(true);
  };

  const handleDeleteEquipment = async (id: string) => {
    try {
      const response = await fetch(`/api/equipment/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Failed to delete equipment');

      toast.success('Equipment deleted successfully!');
      setDeleteDialog({ open: false, type: '', id: '' });
      await fetchData();
    } catch (error) {
      console.error('Error deleting equipment:', error);
      toast.error('Failed to delete equipment');
    }
  };

  const resetEquipmentForm = () => {
    setEquipmentForm({ controlId: '', name: '', category: '', quantity: '', condition: 'Good' });
  };

  // CRUD Operations for Bookings
  const handleSaveBooking = async () => {
    setSubmitting(true);
    try {
      if (!bookingForm.resourceId || !bookingForm.bookedBy || !bookingForm.purpose ||
          !bookingForm.date || !bookingForm.startTime || !bookingForm.endTime) {
        toast.error('Please fill in all required fields');
        setSubmitting(false);
        return;
      }

      const url = editingBooking ? `/api/bookings/${editingBooking.id}` : '/api/bookings';
      const method = editingBooking ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookingForm)
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to save booking');
      }

      toast.success(editingBooking ? 'Booking updated successfully!' : 'Booking created successfully!');
      setBookingDialog(false);
      setEditingBooking(null);
      resetBookingForm();
      await fetchData();
    } catch (error: any) {
      console.error('Error saving booking:', error);
      toast.error(error.message || 'Failed to save booking');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditBooking = (booking: Booking) => {
    setEditingBooking(booking);
    setBookingForm({
      controlId: booking.controlId,
      resourceType: booking.resourceType,
      resourceId: booking.resourceId,
      resourceName: booking.resourceName,
      bookedBy: booking.bookedBy,
      purpose: booking.purpose,
      date: booking.date,
      startTime: booking.startTime,
      endTime: booking.endTime,
      status: booking.status
    });
    setBookingDialog(true);
  };

  const handleDeleteBooking = async (id: string) => {
    try {
      const response = await fetch(`/api/bookings/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Failed to delete booking');

      toast.success('Booking deleted successfully!');
      setDeleteDialog({ open: false, type: '', id: '' });
      await fetchData();
    } catch (error) {
      console.error('Error deleting booking:', error);
      toast.error('Failed to delete booking');
    }
  };

  const resetBookingForm = () => {
    setBookingForm({
      controlId: '',
      resourceType: 'facility',
      resourceId: '',
      resourceName: '',
      bookedBy: '',
      purpose: '',
      date: '',
      startTime: '',
      endTime: '',
      status: 'Confirmed'
    });
  };

  // Handle resource selection in booking form
  const handleResourceChange = (value: string) => {
    if (bookingForm.resourceType === 'facility') {
      const facility = facilities.find(f => f.id === value);
      setBookingForm({
        ...bookingForm,
        resourceId: value,
        resourceName: facility?.name || ''
      });
    } else {
      const eq = equipment.find(e => e.id === value);
      setBookingForm({
        ...bookingForm,
        resourceId: value,
        resourceName: eq?.name || ''
      });
    }
  };

  // Export bookings to CSV
  const exportToCSV = async () => {
    try {
      const response = await fetch('/api/bookings');
      const data = await response.json();

      // Create CSV headers
      const headers = ['ID', 'Resource', 'Booked By', 'Date', 'Time', 'Purpose', 'Status'];

      // Create CSV rows
      const rows = data.map((booking: Booking) => {
        const timeRange = `${booking.startTime} - ${booking.endTime}`;
        // Escape commas and quotes in values
        const escapeValue = (val: string) => {
          if (val.includes(',') || val.includes('"') || val.includes('\n')) {
            return `"${val.replace(/"/g, '""')}"`;
          }
          return val;
        };

        return [
          escapeValue(booking.id),
          escapeValue(booking.resourceName),
          escapeValue(booking.bookedBy),
          escapeValue(booking.date),
          escapeValue(timeRange),
          escapeValue(booking.purpose),
          escapeValue(booking.status)
        ].join(',');
      });

      // Combine headers and rows
      const csv = [headers.join(','), ...rows].join('\n');

      // Create blob and download
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);

      link.setAttribute('href', url);
      link.setAttribute('download', 'bookings_export.csv');
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success('Bookings exported successfully!');
    } catch (error) {
      console.error('Error exporting CSV:', error);
      toast.error('Failed to export bookings');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen relative">
        {/* Background with blur */}
        <div
          className="fixed inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: 'url(/background.png)',
            filter: 'blur(8px)',
            transform: 'scale(1.05)',
          }}
        />
        <div className="fixed inset-0 bg-gradient-to-br from-slate-900/80 via-purple-900/70 to-slate-900/80" />

        {/* Content */}
        <div className="relative z-10 p-4 md:p-8">
          <div className="max-w-7xl mx-auto space-y-6">
            <Skeleton className="h-12 w-80 mx-auto" />
            <div className="grid gap-4 md:grid-cols-3">
              <Card className="backdrop-blur-xl bg-white/10 border-white/20 shadow-2xl">
                <CardHeader><Skeleton className="h-6 w-32" /></CardHeader>
                <CardContent><Skeleton className="h-10 w-20" /></CardContent>
              </Card>
              <Card className="backdrop-blur-xl bg-white/10 border-white/20 shadow-2xl">
                <CardHeader><Skeleton className="h-6 w-32" /></CardHeader>
                <CardContent><Skeleton className="h-10 w-20" /></CardContent>
              </Card>
              <Card className="backdrop-blur-xl bg-white/10 border-white/20 shadow-2xl">
                <CardHeader><Skeleton className="h-6 w-32" /></CardHeader>
                <CardContent><Skeleton className="h-10 w-20" /></CardContent>
              </Card>
            </div>
            <Card className="backdrop-blur-xl bg-white/10 border-white/20 shadow-2xl">
              <CardContent className="pt-6"><Skeleton className="h-96 w-full" /></CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative flex flex-col">
      {/* Background with blur */}
      <div
        className="fixed inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: 'url(/background.png)',
          filter: 'blur(12px)',
          transform: 'scale(1.1)',
        }}
      />
      <div className="fixed inset-0 bg-gradient-to-br from-slate-900/85 via-purple-900/75 to-indigo-900/85" />

      {/* Content */}
      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Low Stock Alerts */}
        {lowStockAlerts.length > 0 && (
          <div className="border-b bg-amber-500/95 backdrop-blur-xl">
            {lowStockAlerts.map((alert, idx) => (
              <Alert key={idx} className="border-amber-600/50 bg-transparent">
                <AlertTriangle className="h-4 w-4 text-amber-100" />
                <AlertDescription className="text-amber-50 font-medium">
                  ⚠️ Low stock alert: {alert.name} has only {alert.quantity} {alert.quantity === 1 ? 'unit' : 'units'} left!
                </AlertDescription>
              </Alert>
            ))}
          </div>
        )}

        {/* Header */}
        <header className="border-b border-white/20 backdrop-blur-xl bg-white/5">
          <div className="container mx-auto px-4 py-8">
            <div className="text-center">
              <h1 className="text-5xl md:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-amber-400 flex items-center justify-center gap-4 mb-3">
                <FileText className="h-12 w-12 text-purple-400" />
                EduReserve
              </h1>
              <p className="text-lg md:text-xl text-white/80 font-light">
                School Facility & Equipment Booking System
              </p>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 container mx-auto px-4 py-8">
          {/* Dashboard Statistics */}
          <div className="grid gap-6 md:grid-cols-3 mb-8">
            <Card className="backdrop-blur-xl bg-white/10 border-white/20 shadow-2xl hover:shadow-purple-500/20 hover:scale-[1.02] transition-all duration-300 group">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <CardTitle className="text-white font-semibold">Total Facilities</CardTitle>
                <div className="p-3 rounded-full bg-purple-500/20 group-hover:bg-purple-500/30 transition-colors">
                  <Building2 className="h-5 w-5 text-purple-300" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-pink-300">
                  {facilities.length}
                </div>
              </CardContent>
            </Card>

            <Card className="backdrop-blur-xl bg-white/10 border-white/20 shadow-2xl hover:shadow-blue-500/20 hover:scale-[1.02] transition-all duration-300 group">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <CardTitle className="text-white font-semibold">Total Equipment</CardTitle>
                <div className="p-3 rounded-full bg-blue-500/20 group-hover:bg-blue-500/30 transition-colors">
                  <Package className="h-5 w-5 text-blue-300" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-300 to-cyan-300">
                  {equipment.length}
                </div>
              </CardContent>
            </Card>

            <Card className="backdrop-blur-xl bg-white/10 border-white/20 shadow-2xl hover:shadow-amber-500/20 hover:scale-[1.02] transition-all duration-300 group">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <CardTitle className="text-white font-semibold">Upcoming Bookings</CardTitle>
                <div className="p-3 rounded-full bg-amber-500/20 group-hover:bg-amber-500/30 transition-colors">
                  <Calendar className="h-5 w-5 text-amber-300" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-300 to-orange-300">
                  {bookings.length}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Tabs */}
          <Tabs defaultValue="bookings" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3 bg-white/10 backdrop-blur-xl border border-white/20 h-14">
              <TabsTrigger value="bookings" className="text-white data-[state=active]:bg-purple-500/30 data-[state=active]:text-white transition-all">
                <Calendar className="h-4 w-4 mr-2" />
                Bookings
              </TabsTrigger>
              <TabsTrigger value="facilities" className="text-white data-[state=active]:bg-blue-500/30 data-[state=active]:text-white transition-all">
                <Building2 className="h-4 w-4 mr-2" />
                Facilities
              </TabsTrigger>
              <TabsTrigger value="equipment" className="text-white data-[state=active]:bg-amber-500/30 data-[state=active]:text-white transition-all">
                <Package className="h-4 w-4 mr-2" />
                Equipment
              </TabsTrigger>
            </TabsList>

            {/* Bookings Tab */}
            <TabsContent value="bookings">
              <Card className="backdrop-blur-xl bg-white/10 border-white/20 shadow-2xl">
                <CardHeader>
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div>
                      <CardTitle className="text-2xl text-white font-bold">Bookings Management</CardTitle>
                      <CardDescription className="text-white/70">View, create, and manage resource bookings</CardDescription>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" onClick={exportToCSV} className="bg-white/10 hover:bg-white/20 text-white border-white/20">
                        <Download className="h-4 w-4 mr-2" />
                        Export CSV
                      </Button>
                      <Button onClick={() => { setEditingBooking(null); resetBookingForm(); setBookingDialog(true); }} className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white shadow-lg hover:shadow-purple-500/50">
                        <Plus className="h-4 w-4 mr-2" />
                        New Booking
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="rounded-md border border-white/10 overflow-hidden bg-white/5">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-white/10 bg-white/5 hover:bg-white/10">
                          <TableHead className="text-white font-semibold">Control ID</TableHead>
                          <TableHead className="text-white font-semibold">Resource</TableHead>
                          <TableHead className="text-white font-semibold">Type</TableHead>
                          <TableHead className="text-white font-semibold">Booked By</TableHead>
                          <TableHead className="text-white font-semibold">Date</TableHead>
                          <TableHead className="text-white font-semibold">Time</TableHead>
                          <TableHead className="text-white font-semibold">Purpose</TableHead>
                          <TableHead className="text-white font-semibold">Status</TableHead>
                          <TableHead className="text-right text-white font-semibold">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {bookings.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={9} className="text-center text-white/60 py-12">
                              <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                              <p className="text-lg">No bookings found</p>
                              <p className="text-sm">Create your first booking to get started</p>
                            </TableCell>
                          </TableRow>
                        ) : (
                          bookings.map((booking) => (
                            <TableRow key={booking.id} className="border-white/5 hover:bg-white/5 transition-colors">
                              <TableCell className="font-mono text-sm text-purple-300 font-semibold">{booking.controlId}</TableCell>
                              <TableCell className="text-white font-medium">{booking.resourceName}</TableCell>
                              <TableCell>
                                <Badge variant={booking.resourceType === 'facility' ? 'default' : 'secondary'} className="bg-purple-500/20 text-purple-200 hover:bg-purple-500/30">
                                  {booking.resourceType}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-white/90">{booking.bookedBy}</TableCell>
                              <TableCell className="text-white/90">{booking.date}</TableCell>
                              <TableCell className="text-white/90">{booking.startTime} - {booking.endTime}</TableCell>
                              <TableCell className="text-white/90">{booking.purpose}</TableCell>
                              <TableCell>
                                <Badge variant={booking.status === 'Confirmed' ? 'default' : 'outline'} className="bg-green-500/20 text-green-200 hover:bg-green-500/30 border-green-500/30">
                                  {booking.status}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-right">
                                <div className="flex justify-end gap-2">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleEditBooking(booking)}
                                    className="text-blue-300 hover:text-blue-200 hover:bg-blue-500/20"
                                  >
                                    <Pencil className="h-4 w-4" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setDeleteDialog({ open: true, type: 'booking', id: booking.id })}
                                    className="text-red-300 hover:text-red-200 hover:bg-red-500/20"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Facilities Tab */}
            <TabsContent value="facilities">
              <Card className="backdrop-blur-xl bg-white/10 border-white/20 shadow-2xl">
                <CardHeader>
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div>
                      <CardTitle className="text-2xl text-white font-bold">Facilities Management</CardTitle>
                      <CardDescription className="text-white/70">Manage school facilities like labs, halls, and rooms</CardDescription>
                    </div>
                    <Button onClick={() => { setEditingFacility(null); resetFacilityForm(); setFacilityDialog(true); }} className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white shadow-lg hover:shadow-blue-500/50">
                      <Plus className="h-4 w-4 mr-2" />
                      New Facility
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="rounded-md border border-white/10 overflow-hidden bg-white/5">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-white/10 bg-white/5 hover:bg-white/10">
                          <TableHead className="text-white font-semibold">Control ID</TableHead>
                          <TableHead className="text-white font-semibold">Name</TableHead>
                          <TableHead className="text-white font-semibold">Type</TableHead>
                          <TableHead className="text-white font-semibold">Capacity</TableHead>
                          <TableHead className="text-white font-semibold">Location</TableHead>
                          <TableHead className="text-white font-semibold">Status</TableHead>
                          <TableHead className="text-right text-white font-semibold">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {facilities.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={7} className="text-center text-white/60 py-12">
                              <Building2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                              <p className="text-lg">No facilities found</p>
                              <p className="text-sm">Add your first facility to get started</p>
                            </TableCell>
                          </TableRow>
                        ) : (
                          facilities.map((facility) => (
                            <TableRow key={facility.id} className="border-white/5 hover:bg-white/5 transition-colors">
                              <TableCell className="font-mono text-sm text-blue-300 font-semibold">{facility.controlId}</TableCell>
                              <TableCell className="text-white font-medium">{facility.name}</TableCell>
                              <TableCell className="text-white/90">{facility.type}</TableCell>
                              <TableCell className="text-white/90">
                                <div className="flex items-center gap-2">
                                  <Users className="h-4 w-4 text-blue-300" />
                                  {facility.capacity}
                                </div>
                              </TableCell>
                              <TableCell className="text-white/90">
                                <div className="flex items-center gap-2">
                                  <MapPin className="h-4 w-4 text-blue-300" />
                                  {facility.location}
                                </div>
                              </TableCell>
                              <TableCell>
                                <Badge
                                  variant={
                                    facility.status === 'Available' ? 'default' :
                                    facility.status === 'Under Maintenance' ? 'secondary' : 'destructive'
                                  }
                                  className={
                                    facility.status === 'Available' ? 'bg-green-500/20 text-green-200 hover:bg-green-500/30' :
                                    facility.status === 'Under Maintenance' ? 'bg-amber-500/20 text-amber-200 hover:bg-amber-500/30' :
                                    'bg-red-500/20 text-red-200 hover:bg-red-500/30'
                                  }
                                >
                                  {facility.status}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-right">
                                <div className="flex justify-end gap-2">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleEditFacility(facility)}
                                    className="text-blue-300 hover:text-blue-200 hover:bg-blue-500/20"
                                  >
                                    <Pencil className="h-4 w-4" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setDeleteDialog({ open: true, type: 'facility', id: facility.id })}
                                    className="text-red-300 hover:text-red-200 hover:bg-red-500/20"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Equipment Tab */}
            <TabsContent value="equipment">
              <Card className="backdrop-blur-xl bg-white/10 border-white/20 shadow-2xl">
                <CardHeader>
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div>
                      <CardTitle className="text-2xl text-white font-bold">Equipment Management</CardTitle>
                      <CardDescription className="text-white/70">Manage movable equipment like projectors, laptops, and microscopes</CardDescription>
                    </div>
                    <Button onClick={() => { setEditingEquipment(null); resetEquipmentForm(); setEquipmentDialog(true); }} className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-lg hover:shadow-amber-500/50">
                      <Plus className="h-4 w-4 mr-2" />
                      New Equipment
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="rounded-md border border-white/10 overflow-hidden bg-white/5">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-white/10 bg-white/5 hover:bg-white/10">
                          <TableHead className="text-white font-semibold">Control ID</TableHead>
                          <TableHead className="text-white font-semibold">Name</TableHead>
                          <TableHead className="text-white font-semibold">Category</TableHead>
                          <TableHead className="text-white font-semibold">Total Qty</TableHead>
                          <TableHead className="text-white font-semibold">Available</TableHead>
                          <TableHead className="text-white font-semibold">Condition</TableHead>
                          <TableHead className="text-right text-white font-semibold">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {equipment.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={7} className="text-center text-white/60 py-12">
                              <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
                              <p className="text-lg">No equipment found</p>
                              <p className="text-sm">Add your first equipment to get started</p>
                            </TableCell>
                          </TableRow>
                        ) : (
                          equipment.map((eq) => (
                            <TableRow key={eq.id} className="border-white/5 hover:bg-white/5 transition-colors">
                              <TableCell className="font-mono text-sm text-amber-300 font-semibold">{eq.controlId}</TableCell>
                              <TableCell className="text-white font-medium">{eq.name}</TableCell>
                              <TableCell className="text-white/90">
                                <div className="flex items-center gap-2">
                                  <Tag className="h-4 w-4 text-amber-300" />
                                  {eq.category}
                                </div>
                              </TableCell>
                              <TableCell className="text-white/90">{eq.quantity}</TableCell>
                              <TableCell>
                                <Badge variant={eq.availableQuantity <= 2 ? 'destructive' : 'default'} className={eq.availableQuantity <= 2 ? 'bg-red-500/20 text-red-200 hover:bg-red-500/30' : 'bg-green-500/20 text-green-200 hover:bg-green-500/30'}>
                                  {eq.availableQuantity}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-white/90">{eq.condition}</TableCell>
                              <TableCell className="text-right">
                                <div className="flex justify-end gap-2">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleEditEquipment(eq)}
                                    className="text-blue-300 hover:text-blue-200 hover:bg-blue-500/20"
                                  >
                                    <Pencil className="h-4 w-4" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setDeleteDialog({ open: true, type: 'equipment', id: eq.id })}
                                    className="text-red-300 hover:text-red-200 hover:bg-red-500/20"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </main>

        {/* Footer */}
        <footer className="border-t border-white/20 backdrop-blur-xl bg-white/5 py-6 mt-auto">
          <div className="container mx-auto px-4 text-center">
            <p className="text-white/70">
              EduReserve - School Facility & Equipment Booking System
            </p>
            <p className="text-white/50 text-sm mt-1">
              Built with Next.js 16 + TypeScript + Tailwind CSS
            </p>
          </div>
        </footer>
      </div>

      {/* Facility Dialog */}
      <Dialog open={facilityDialog} onOpenChange={setFacilityDialog}>
        <DialogContent className="backdrop-blur-2xl bg-slate-900/95 border border-white/20 text-white">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
              {editingFacility ? 'Edit Facility' : 'New Facility'}
            </DialogTitle>
            <DialogDescription className="text-white/70">
              {editingFacility ? 'Update the facility information' : 'Add a new facility to the system'}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="facility-controlId" className="text-white">Control ID</Label>
              <Input
                id="facility-controlId"
                value={facilityForm.controlId}
                onChange={(e) => setFacilityForm({ ...facilityForm, controlId: e.target.value })}
                placeholder="e.g., F006 (Leave empty for auto-generation)"
                className="bg-white/10 border-white/20 text-white placeholder:text-white/40 focus:border-blue-400"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="facility-name" className="text-white">Name *</Label>
              <Input
                id="facility-name"
                value={facilityForm.name}
                onChange={(e) => setFacilityForm({ ...facilityForm, name: e.target.value })}
                placeholder="e.g., Computer Lab A"
                className="bg-white/10 border-white/20 text-white placeholder:text-white/40 focus:border-blue-400"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="facility-type" className="text-white">Type *</Label>
              <Input
                id="facility-type"
                value={facilityForm.type}
                onChange={(e) => setFacilityForm({ ...facilityForm, type: e.target.value })}
                placeholder="e.g., Lab, Hall, Room"
                className="bg-white/10 border-white/20 text-white placeholder:text-white/40 focus:border-blue-400"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="facility-capacity" className="text-white">Capacity *</Label>
              <Input
                id="facility-capacity"
                type="number"
                value={facilityForm.capacity}
                onChange={(e) => setFacilityForm({ ...facilityForm, capacity: e.target.value })}
                placeholder="e.g., 30"
                className="bg-white/10 border-white/20 text-white placeholder:text-white/40 focus:border-blue-400"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="facility-location" className="text-white">Location *</Label>
              <Input
                id="facility-location"
                value={facilityForm.location}
                onChange={(e) => setFacilityForm({ ...facilityForm, location: e.target.value })}
                placeholder="e.g., Building 2, Floor 1"
                className="bg-white/10 border-white/20 text-white placeholder:text-white/40 focus:border-blue-400"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="facility-status" className="text-white">Status</Label>
              <Select
                value={facilityForm.status}
                onValueChange={(value) => setFacilityForm({ ...facilityForm, status: value })}
              >
                <SelectTrigger id="facility-status" className="bg-white/10 border-white/20 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-900/95 border border-white/20 text-white">
                  <SelectItem value="Available">Available</SelectItem>
                  <SelectItem value="Under Maintenance">Under Maintenance</SelectItem>
                  <SelectItem value="Booked">Booked</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFacilityDialog(false)} className="bg-white/10 text-white border-white/20 hover:bg-white/20">
              Cancel
            </Button>
            <Button onClick={handleSaveFacility} disabled={submitting} className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white">
              {submitting ? 'Saving...' : editingFacility ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Equipment Dialog */}
      <Dialog open={equipmentDialog} onOpenChange={setEquipmentDialog}>
        <DialogContent className="backdrop-blur-2xl bg-slate-900/95 border border-white/20 text-white">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent">
              {editingEquipment ? 'Edit Equipment' : 'New Equipment'}
            </DialogTitle>
            <DialogDescription className="text-white/70">
              {editingEquipment ? 'Update the equipment information' : 'Add new equipment to the system'}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="equipment-controlId" className="text-white">Control ID</Label>
              <Input
                id="equipment-controlId"
                value={equipmentForm.controlId}
                onChange={(e) => setEquipmentForm({ ...equipmentForm, controlId: e.target.value })}
                placeholder="e.g., E006 (Leave empty for auto-generation)"
                className="bg-white/10 border-white/20 text-white placeholder:text-white/40 focus:border-amber-400"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="equipment-name" className="text-white">Name *</Label>
              <Input
                id="equipment-name"
                value={equipmentForm.name}
                onChange={(e) => setEquipmentForm({ ...equipmentForm, name: e.target.value })}
                placeholder="e.g., Epson Projector X200"
                className="bg-white/10 border-white/20 text-white placeholder:text-white/40 focus:border-amber-400"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="equipment-category" className="text-white">Category *</Label>
              <Input
                id="equipment-category"
                value={equipmentForm.category}
                onChange={(e) => setEquipmentForm({ ...equipmentForm, category: e.target.value })}
                placeholder="e.g., Audio-Visual"
                className="bg-white/10 border-white/20 text-white placeholder:text-white/40 focus:border-amber-400"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="equipment-quantity" className="text-white">Quantity *</Label>
              <Input
                id="equipment-quantity"
                type="number"
                value={equipmentForm.quantity}
                onChange={(e) => setEquipmentForm({ ...equipmentForm, quantity: e.target.value })}
                placeholder="e.g., 5"
                className="bg-white/10 border-white/20 text-white placeholder:text-white/40 focus:border-amber-400"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="equipment-condition" className="text-white">Condition</Label>
              <Select
                value={equipmentForm.condition}
                onValueChange={(value) => setEquipmentForm({ ...equipmentForm, condition: value })}
              >
                <SelectTrigger id="equipment-condition" className="bg-white/10 border-white/20 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-900/95 border border-white/20 text-white">
                  <SelectItem value="Good">Good</SelectItem>
                  <SelectItem value="Fair">Fair</SelectItem>
                  <SelectItem value="Poor">Poor</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEquipmentDialog(false)} className="bg-white/10 text-white border-white/20 hover:bg-white/20">
              Cancel
            </Button>
            <Button onClick={handleSaveEquipment} disabled={submitting} className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white">
              {submitting ? 'Saving...' : editingEquipment ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Booking Dialog */}
      <Dialog open={bookingDialog} onOpenChange={setBookingDialog}>
        <DialogContent className="backdrop-blur-2xl bg-slate-900/95 border border-white/20 text-white max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              {editingBooking ? 'Edit Booking' : 'New Booking'}
            </DialogTitle>
            <DialogDescription className="text-white/70">
              {editingBooking ? 'Update the booking details' : 'Create a new booking for a facility or equipment'}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="booking-controlId" className="text-white">Control ID</Label>
              <Input
                id="booking-controlId"
                value={bookingForm.controlId}
                onChange={(e) => setBookingForm({ ...bookingForm, controlId: e.target.value })}
                placeholder="e.g., B001 (Leave empty for auto-generation)"
                className="bg-white/10 border-white/20 text-white placeholder:text-white/40 focus:border-purple-400"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="booking-resource-type" className="text-white">Resource Type *</Label>
              <Select
                value={bookingForm.resourceType}
                onValueChange={(value) => setBookingForm({ ...bookingForm, resourceType: value, resourceId: '', resourceName: '' })}
              >
                <SelectTrigger id="booking-resource-type" className="bg-white/10 border-white/20 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-900/95 border border-white/20 text-white">
                  <SelectItem value="facility">Facility</SelectItem>
                  <SelectItem value="equipment">Equipment</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="booking-resource" className="text-white">Resource *</Label>
              <Select
                value={bookingForm.resourceId}
                onValueChange={handleResourceChange}
                disabled={!bookingForm.resourceType}
              >
                <SelectTrigger id="booking-resource" className="bg-white/10 border-white/20 text-white">
                  <SelectValue placeholder={bookingForm.resourceType === 'facility' ? 'Select a facility' : 'Select equipment'} />
                </SelectTrigger>
                <SelectContent className="bg-slate-900/95 border border-white/20 text-white">
                  {bookingForm.resourceType === 'facility' ? (
                    facilities.filter(f => f.status === 'Available').map((f) => (
                      <SelectItem key={f.id} value={f.id}>{f.name} ({f.type})</SelectItem>
                    ))
                  ) : (
                    equipment.filter(e => e.availableQuantity > 0).map((e) => (
                      <SelectItem key={e.id} value={e.id}>{e.name} ({e.availableQuantity} available)</SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="booking-booked-by" className="text-white">Booked By *</Label>
              <Input
                id="booking-booked-by"
                value={bookingForm.bookedBy}
                onChange={(e) => setBookingForm({ ...bookingForm, bookedBy: e.target.value })}
                placeholder="e.g., Dr. Smith"
                className="bg-white/10 border-white/20 text-white placeholder:text-white/40 focus:border-purple-400"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="booking-purpose" className="text-white">Purpose *</Label>
              <Input
                id="booking-purpose"
                value={bookingForm.purpose}
                onChange={(e) => setBookingForm({ ...bookingForm, purpose: e.target.value })}
                placeholder="e.g., Midterm exam"
                className="bg-white/10 border-white/20 text-white placeholder:text-white/40 focus:border-purple-400"
              />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="booking-date" className="text-white">Date *</Label>
                <Input
                  id="booking-date"
                  type="date"
                  value={bookingForm.date}
                  onChange={(e) => setBookingForm({ ...bookingForm, date: e.target.value })}
                  className="bg-white/10 border-white/20 text-white focus:border-purple-400"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="booking-start-time" className="text-white">Start Time *</Label>
                <Input
                  id="booking-start-time"
                  type="time"
                  value={bookingForm.startTime}
                  onChange={(e) => setBookingForm({ ...bookingForm, startTime: e.target.value })}
                  className="bg-white/10 border-white/20 text-white focus:border-purple-400"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="booking-end-time" className="text-white">End Time *</Label>
                <Input
                  id="booking-end-time"
                  type="time"
                  value={bookingForm.endTime}
                  onChange={(e) => setBookingForm({ ...bookingForm, endTime: e.target.value })}
                  className="bg-white/10 border-white/20 text-white focus:border-purple-400"
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="booking-status" className="text-white">Status</Label>
              <Select
                value={bookingForm.status}
                onValueChange={(value) => setBookingForm({ ...bookingForm, status: value })}
              >
                <SelectTrigger id="booking-status" className="bg-white/10 border-white/20 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-900/95 border border-white/20 text-white">
                  <SelectItem value="Confirmed">Confirmed</SelectItem>
                  <SelectItem value="Pending">Pending</SelectItem>
                  <SelectItem value="Cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBookingDialog(false)} className="bg-white/10 text-white border-white/20 hover:bg-white/20">
              Cancel
            </Button>
            <Button onClick={handleSaveBooking} disabled={submitting} className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white">
              {submitting ? 'Saving...' : editingBooking ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({ ...deleteDialog, open })}>
        <AlertDialogContent className="backdrop-blur-2xl bg-slate-900/95 border border-white/20 text-white">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl font-bold text-white">Are you sure?</AlertDialogTitle>
            <AlertDialogDescription className="text-white/70">
              This action cannot be undone. This will permanently delete the {deleteDialog.type}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-white/10 text-white border-white/20 hover:bg-white/20">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleteDialog.type === 'facility') handleDeleteFacility(deleteDialog.id);
                else if (deleteDialog.type === 'equipment') handleDeleteEquipment(deleteDialog.id);
                else if (deleteDialog.type === 'booking') handleDeleteBooking(deleteDialog.id);
              }}
              className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white border-0"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
