'use client';

import { createSupabaseBrowser } from '@/lib/supabase/client';
import { useEffect, useState } from 'react';

export default function TestSupabase() {
    const [status, setStatus] = useState<string>('Testing connection...');
    const [data, setData] = useState<any>(null);

    useEffect(() => {
        async function checkConnection() {
            try {
                const supabase = createSupabaseBrowser();
                // Try to fetch from 'products' table (even if empty)
                // Ensure you have run the SQL script to create this table!
                const { data, error } = await supabase.from('products').select('*').limit(5);

                if (error) {
                    setStatus('❌ Connection Failed: ' + error.message);
                    console.error(error);
                } else {
                    setStatus('✅ Connection Successful!');
                    setData(data);
                }
            } catch (err: any) {
                setStatus('❌ Error: ' + err.message);
            }
        }

        checkConnection();
    }, []);

    return (
        <div className="p-8 font-sans">
            <h1 className="text-2xl font-bold mb-4">Supabase Connection Test</h1>
            <div className={`p-4 rounded-md mb-4 ${status.includes('Successful') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                {status}
            </div>

            <h2 className="text-xl font-semibold mb-2">Data from 'products' table:</h2>
            <pre className="bg-gray-100 p-4 rounded overflow-auto text-sm">
                {data ? JSON.stringify(data, null, 2) : 'No data fetched yet or error occurred.'}
            </pre>

            <div className="mt-8 text-sm text-gray-500">
                <p>If you see an error about "relation does not exist", make sure you ran the SQL setup script in Supabase Dashboard.</p>
            </div>
        </div>
    );
}
