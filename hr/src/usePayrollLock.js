import { useEffect, useState } from "react";
import api from "./api";

export default function usePayrollLock(month, year) {
    const [locked, setLocked] = useState(false);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!month || !year) return;

        const load = async() => {
            try {
                setLoading(true);
                const res = await api.get(`/payroll/status/${month}/${year}`);
                setLocked(res.data.locked);
            } catch {
                setLocked(false);
            } finally {
                setLoading(false);
            }
        };

        load();
    }, [month, year]);

    return { locked, loading };
}