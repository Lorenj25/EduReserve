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
import { Building2, Package, Calendar, Download, Plus, Pencil, Trash2, AlertTriangle, FileText } from 'lucide-react';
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
      <div className="min-h-screen bg-background p-4 md:p-8">
        <div className="max-w-7xl mx-auto space-y-6">
          <Skeleton className="h-8 w-64" />
          <div className="grid gap-4 md:grid-cols-3">
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
          </div>
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Low Stock Alerts */}
      {lowStockAlerts.length > 0 && (
        <div className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          {lowStockAlerts.map((alert, idx) => (
            <Alert key={idx} className="border-orange-500/50 bg-orange-500/10">
              <AlertTriangle className="h-4 w-4 text-orange-500" />
              <AlertDescription className="text-orange-700 dark:text-orange-300">
                ⚠️ Low stock alert: {alert.name} has only {alert.quantity} {alert.quantity === 1 ? 'unit' : 'units'} left!
              </AlertDescription>
            </Alert>
          ))}
        </div>
      )}

      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <FileText className="h-8 w-8 text-primary" />
            EduReserve
          </h1>
          <p className="text-muted-foreground mt-2">School Facility & Equipment Booking System</p>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-6">
        {/* Dashboard Statistics */}
        <div className="grid gap-4 md:grid-cols-3 mb-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Facilities</CardTitle>
              <Building2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{facilities.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Equipment</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{equipment.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Upcoming Bookings</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{bookings.length}</div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="bookings" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="bookings">Bookings</TabsTrigger>
            <TabsTrigger value="facilities">Facilities</TabsTrigger>
            <TabsTrigger value="equipment">Equipment</TabsTrigger>
          </TabsList>

          {/* Bookings Tab */}
          <TabsContent value="bookings">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Bookings Management</CardTitle>
                    <CardDescription>View, create, and manage resource bookings</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={exportToCSV}>
                      <Download className="h-4 w-4 mr-2" />
                      Export CSV
                    </Button>
                    <Button onClick={() => { setEditingBooking(null); resetBookingForm(); setBookingDialog(true); }}>
                      <Plus className="h-4 w-4 mr-2" />
                      New Booking
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Control ID</TableHead>
                        <TableHead>Resource</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Booked By</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Time</TableHead>
                        <TableHead>Purpose</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {bookings.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={9} className="text-center text-muted-foreground">
                            No bookings found. Create your first booking to get started.
                          </TableCell>
                        </TableRow>
                      ) : (
                        bookings.map((booking) => (
                          <TableRow key={booking.id}>
                            <TableCell className="font-mono text-sm">{booking.controlId}</TableCell>
                            <TableCell className="font-medium">{booking.resourceName}</TableCell>
                            <TableCell>
                              <Badge variant={booking.resourceType === 'facility' ? 'default' : 'secondary'}>
                                {booking.resourceType}
                              </Badge>
                            </TableCell>
                            <TableCell>{booking.bookedBy}</TableCell>
                            <TableCell>{booking.date}</TableCell>
                            <TableCell>{booking.startTime} - {booking.endTime}</TableCell>
                            <TableCell>{booking.purpose}</TableCell>
                            <TableCell>
                              <Badge variant={booking.status === 'Confirmed' ? 'default' : 'outline'}>
                                {booking.status}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleEditBooking(booking)}
                                >
                                  <Pencil className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setDeleteDialog({ open: true, type: 'booking', id: booking.id })}
                                >
                                  <Trash2 className="h-4 w-4 text-destructive" />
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
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Facilities Management</CardTitle>
                    <CardDescription>Manage school facilities like labs, halls, and rooms</CardDescription>
                  </div>
                  <Button onClick={() => { setEditingFacility(null); resetFacilityForm(); setFacilityDialog(true); }}>
                    <Plus className="h-4 w-4 mr-2" />
                    New Facility
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Control ID</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Capacity</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {facilities.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center text-muted-foreground">
                            No facilities found. Add your first facility to get started.
                          </TableCell>
                        </TableRow>
                      ) : (
                        facilities.map((facility) => (
                          <TableRow key={facility.id}>
                            <TableCell className="font-mono text-sm">{facility.controlId}</TableCell>
                            <TableCell className="font-medium">{facility.name}</TableCell>
                            <TableCell>{facility.type}</TableCell>
                            <TableCell>{facility.capacity}</TableCell>
                            <TableCell>{facility.location}</TableCell>
                            <TableCell>
                              <Badge
                                variant={
                                  facility.status === 'Available' ? 'default' :
                                  facility.status === 'Under Maintenance' ? 'secondary' : 'destructive'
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
                                >
                                  <Pencil className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setDeleteDialog({ open: true, type: 'facility', id: facility.id })}
                                >
                                  <Trash2 className="h-4 w-4 text-destructive" />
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
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Equipment Management</CardTitle>
                    <CardDescription>Manage movable equipment like projectors, laptops, and microscopes</CardDescription>
                  </div>
                  <Button onClick={() => { setEditingEquipment(null); resetEquipmentForm(); setEquipmentDialog(true); }}>
                    <Plus className="h-4 w-4 mr-2" />
                    New Equipment
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Control ID</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Total Qty</TableHead>
                        <TableHead>Available</TableHead>
                        <TableHead>Condition</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {equipment.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center text-muted-foreground">
                            No equipment found. Add your first equipment to get started.
                          </TableCell>
                        </TableRow>
                      ) : (
                        equipment.map((eq) => (
                          <TableRow key={eq.id}>
                            <TableCell className="font-mono text-sm">{eq.controlId}</TableCell>
                            <TableCell className="font-medium">{eq.name}</TableCell>
                            <TableCell>{eq.category}</TableCell>
                            <TableCell>{eq.quantity}</TableCell>
                            <TableCell>
                              <Badge variant={eq.availableQuantity <= 2 ? 'destructive' : 'default'}>
                                {eq.availableQuantity}
                              </Badge>
                            </TableCell>
                            <TableCell>{eq.condition}</TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleEditEquipment(eq)}
                                >
                                  <Pencil className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setDeleteDialog({ open: true, type: 'equipment', id: eq.id })}
                                >
                                  <Trash2 className="h-4 w-4 text-destructive" />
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
      <footer className="border-t py-4 mt-auto">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          EduReserve - School Facility & Equipment Booking System
        </div>
      </footer>

      {/* Facility Dialog */}
      <Dialog open={facilityDialog} onOpenChange={setFacilityDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingFacility ? 'Edit Facility' : 'New Facility'}</DialogTitle>
            <DialogDescription>
              {editingFacility ? 'Update the facility information' : 'Add a new facility to the system'}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="facility-controlId">Control ID</Label>
              <Input
                id="facility-controlId"
                value={facilityForm.controlId}
                onChange={(e) => setFacilityForm({ ...facilityForm, controlId: e.target.value })}
                placeholder="e.g., F006 (Leave empty for auto-generation)"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="facility-name">Name *</Label>
              <Input
                id="facility-name"
                value={facilityForm.name}
                onChange={(e) => setFacilityForm({ ...facilityForm, name: e.target.value })}
                placeholder="e.g., Computer Lab A"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="facility-type">Type *</Label>
              <Input
                id="facility-type"
                value={facilityForm.type}
                onChange={(e) => setFacilityForm({ ...facilityForm, type: e.target.value })}
                placeholder="e.g., Lab, Hall, Room"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="facility-capacity">Capacity *</Label>
              <Input
                id="facility-capacity"
                type="number"
                value={facilityForm.capacity}
                onChange={(e) => setFacilityForm({ ...facilityForm, capacity: e.target.value })}
                placeholder="e.g., 30"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="facility-location">Location *</Label>
              <Input
                id="facility-location"
                value={facilityForm.location}
                onChange={(e) => setFacilityForm({ ...facilityForm, location: e.target.value })}
                placeholder="e.g., Building 2, Floor 1"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="facility-status">Status</Label>
              <Select
                value={facilityForm.status}
                onValueChange={(value) => setFacilityForm({ ...facilityForm, status: value })}
              >
                <SelectTrigger id="facility-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Available">Available</SelectItem>
                  <SelectItem value="Under Maintenance">Under Maintenance</SelectItem>
                  <SelectItem value="Booked">Booked</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFacilityDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveFacility} disabled={submitting}>
              {submitting ? 'Saving...' : editingFacility ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Equipment Dialog */}
      <Dialog open={equipmentDialog} onOpenChange={setEquipmentDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingEquipment ? 'Edit Equipment' : 'New Equipment'}</DialogTitle>
            <DialogDescription>
              {editingEquipment ? 'Update the equipment information' : 'Add new equipment to the system'}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="equipment-controlId">Control ID</Label>
              <Input
                id="equipment-controlId"
                value={equipmentForm.controlId}
                onChange={(e) => setEquipmentForm({ ...equipmentForm, controlId: e.target.value })}
                placeholder="e.g., E006 (Leave empty for auto-generation)"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="equipment-name">Name *</Label>
              <Input
                id="equipment-name"
                value={equipmentForm.name}
                onChange={(e) => setEquipmentForm({ ...equipmentForm, name: e.target.value })}
                placeholder="e.g., Epson Projector X200"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="equipment-category">Category *</Label>
              <Input
                id="equipment-category"
                value={equipmentForm.category}
                onChange={(e) => setEquipmentForm({ ...equipmentForm, category: e.target.value })}
                placeholder="e.g., Audio-Visual"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="equipment-quantity">Quantity *</Label>
              <Input
                id="equipment-quantity"
                type="number"
                value={equipmentForm.quantity}
                onChange={(e) => setEquipmentForm({ ...equipmentForm, quantity: e.target.value })}
                placeholder="e.g., 5"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="equipment-condition">Condition</Label>
              <Select
                value={equipmentForm.condition}
                onValueChange={(value) => setEquipmentForm({ ...equipmentForm, condition: value })}
              >
                <SelectTrigger id="equipment-condition">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Good">Good</SelectItem>
                  <SelectItem value="Fair">Fair</SelectItem>
                  <SelectItem value="Poor">Poor</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEquipmentDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveEquipment} disabled={submitting}>
              {submitting ? 'Saving...' : editingEquipment ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Booking Dialog */}
      <Dialog open={bookingDialog} onOpenChange={setBookingDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingBooking ? 'Edit Booking' : 'New Booking'}</DialogTitle>
            <DialogDescription>
              {editingBooking ? 'Update the booking details' : 'Create a new booking for a facility or equipment'}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="booking-controlId">Control ID</Label>
              <Input
                id="booking-controlId"
                value={bookingForm.controlId}
                onChange={(e) => setBookingForm({ ...bookingForm, controlId: e.target.value })}
                placeholder="e.g., B001 (Leave empty for auto-generation)"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="booking-resource-type">Resource Type *</Label>
              <Select
                value={bookingForm.resourceType}
                onValueChange={(value) => setBookingForm({ ...bookingForm, resourceType: value, resourceId: '', resourceName: '' })}
              >
                <SelectTrigger id="booking-resource-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="facility">Facility</SelectItem>
                  <SelectItem value="equipment">Equipment</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="booking-resource">Resource *</Label>
              <Select
                value={bookingForm.resourceId}
                onValueChange={handleResourceChange}
                disabled={!bookingForm.resourceType}
              >
                <SelectTrigger id="booking-resource">
                  <SelectValue placeholder={bookingForm.resourceType === 'facility' ? 'Select a facility' : 'Select equipment'} />
                </SelectTrigger>
                <SelectContent>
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
              <Label htmlFor="booking-booked-by">Booked By *</Label>
              <Input
                id="booking-booked-by"
                value={bookingForm.bookedBy}
                onChange={(e) => setBookingForm({ ...bookingForm, bookedBy: e.target.value })}
                placeholder="e.g., Dr. Smith"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="booking-purpose">Purpose *</Label>
              <Input
                id="booking-purpose"
                value={bookingForm.purpose}
                onChange={(e) => setBookingForm({ ...bookingForm, purpose: e.target.value })}
                placeholder="e.g., Midterm exam"
              />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="booking-date">Date *</Label>
                <Input
                  id="booking-date"
                  type="date"
                  value={bookingForm.date}
                  onChange={(e) => setBookingForm({ ...bookingForm, date: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="booking-start-time">Start Time *</Label>
                <Input
                  id="booking-start-time"
                  type="time"
                  value={bookingForm.startTime}
                  onChange={(e) => setBookingForm({ ...bookingForm, startTime: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="booking-end-time">End Time *</Label>
                <Input
                  id="booking-end-time"
                  type="time"
                  value={bookingForm.endTime}
                  onChange={(e) => setBookingForm({ ...bookingForm, endTime: e.target.value })}
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="booking-status">Status</Label>
              <Select
                value={bookingForm.status}
                onValueChange={(value) => setBookingForm({ ...bookingForm, status: value })}
              >
                <SelectTrigger id="booking-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Confirmed">Confirmed</SelectItem>
                  <SelectItem value="Pending">Pending</SelectItem>
                  <SelectItem value="Cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBookingDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveBooking} disabled={submitting}>
              {submitting ? 'Saving...' : editingBooking ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({ ...deleteDialog, open })}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the {deleteDialog.type}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleteDialog.type === 'facility') handleDeleteFacility(deleteDialog.id);
                else if (deleteDialog.type === 'equipment') handleDeleteEquipment(deleteDialog.id);
                else if (deleteDialog.type === 'booking') handleDeleteBooking(deleteDialog.id);
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
