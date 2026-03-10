import axios from 'axios';

const API_BASE_URL = 'https://localhost:7205/api/Shelf';

export interface WarehouseShelf {
    id: string;
    companyId: string;
    shelfCode: string;
    shelfName: string;
    zoneType: string; 
    capacity: number;
    currentOccupancy: number;
    isActive: boolean;
}

const mapToCamelCase = (data: any): WarehouseShelf => ({
    id: data.id ?? data.Id,
    companyId: data.companyId ?? data.CompanyId,
    shelfCode: data.shelfCode ?? data.ShelfCode,
    shelfName: data.shelfName ?? data.ShelfName,
    zoneType: data.zoneType ?? data.ZoneType,
    capacity: data.capacity ?? data.Capacity,
    // İşte sorunu çözen o sihirli satır (?? kullanımı):
    currentOccupancy: data.currentOccupancy ?? data.CurrentOccupancy ?? 0,
    isActive: data.isActive ?? data.IsActive ?? true
});

export const fetchShelves = async (
    companyId: string, 
    page: number, 
    pageSize: number, 
    searchTerm?: string, 
    zoneType?: string
) => {
    const response = await axios.get(`${API_BASE_URL}/list/${companyId}`, {
        params: { 
            page, 
            pageSize, 
            searchTerm: searchTerm || undefined, 
            zoneType: zoneType || undefined
        }
    });
    
    return {
        success: response.data.success || response.data.Success,
        data: (response.data.data || response.data.Data || []).map(mapToCamelCase),
        totalCount: response.data.totalCount || response.data.TotalCount || 0
    };
};

export const createShelf = async (data: any) => {
    const response = await axios.post(`${API_BASE_URL}/create`, {
        CompanyId: data.companyId,
        ShelfCode: data.shelfCode,
        ShelfName: data.shelfName,
        ZoneType: data.zoneType, // <--- DÜZELTİLDİ: Number() kaldırıldı
        Capacity: Number(data.capacity),
        CreatedBy: data.createdBy || 'Yunus Emre'
    });
    return response.data;
};

export const updateShelf = async (data: any) => {
    const response = await axios.post(`${API_BASE_URL}/update`, {
        Id: data.id,
        CompanyId: data.companyId,
        ShelfName: data.shelfName,
        ZoneType: data.zoneType, // <--- DÜZELTİLDİ: Number() kaldırıldı
        Capacity: Number(data.capacity),
        CurrentOccupancy: Number(data.currentOccupancy),
        IsActive: data.isActive
    });
    return response.data;
};

export const deleteShelf = async (id: string, companyId: string) => {
    const response = await axios.post(`${API_BASE_URL}/delete`, {
        Id: id,
        CompanyId: companyId
    });
    return response.data;
};