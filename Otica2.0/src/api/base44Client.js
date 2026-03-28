import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "https://cykxurpwrtnmzuomqlvz.supabase.co";
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "sb_publishable_HYAO_Q-BQTBas4C9yaHXUA_9COB4cwe";
export const supabase = createClient(supabaseUrl, supabaseKey);

const createEntityClient = (entityName, isSupabase = false) => {
    // ----------------------------------------
    // FUNÇÕES MOCK LEGASTAS FALLBACK
    // ----------------------------------------
    if (!isSupabase) {
        const getStore = () => {
            const data = localStorage.getItem(`base44_${entityName}`);
            return data ? JSON.parse(data) : [];
        };
        const setStore = (data) => {
            localStorage.setItem(`base44_${entityName}`, JSON.stringify(data));
        };

        return {
            list: async (sort) => {
                await new Promise(r => setTimeout(r, 200));
                let data = getStore();
                if (sort) {
                    const desc = sort.startsWith('-');
                    const field = desc ? sort.substring(1) : sort;
                    data.sort((a, b) => {
                        if (a[field] < b[field]) return desc ? 1 : -1;
                        if (a[field] > b[field]) return desc ? -1 : 1;
                        return 0;
                    });
                }
                return data;
            },
            create: async (item) => {
                await new Promise(r => setTimeout(r, 200));
                const data = getStore();
                const newItem = { ...item, id: Math.random().toString(36).substr(2, 9), created_date: new Date().toISOString() };
                data.push(newItem);
                setStore(data);
                return newItem;
            },
            update: async (id, item) => {
                await new Promise(r => setTimeout(r, 200));
                const data = getStore();
                const index = data.findIndex(i => i.id === id);
                if (index !== -1) {
                    data[index] = { ...data[index], ...item };
                    setStore(data);
                    return data[index];
                }
                throw new Error('Item not found');
            },
            delete: async (id) => {
                await new Promise(r => setTimeout(r, 200));
                const data = getStore();
                const newData = data.filter(i => i.id !== id);
                setStore(newData);
                return { success: true };
            },
            read: async (id) => {
                await new Promise(r => setTimeout(r, 200));
                return getStore().find(i => i.id === id);
            }
        };
    }

    // ----------------------------------------
    // API SUPABASE REAL
    // ----------------------------------------
    return {
        list: async (sort) => {
            let query = supabase.from(entityName).select('*');
            
            // Especial para produtos puxar imagens unidas
            if (entityName === 'products') {
                query = supabase.from('products').select('*, product_media(url)');
            }
            
            if (sort) {
                const desc = sort.startsWith('-');
                const field = desc ? sort.substring(1) : sort;
                const safeField = (field === 'created_date' && entityName === 'products') ? 'created_at' : field;
                query = query.order(safeField, { ascending: !desc });
            }
            
            const { data, error } = await query;
            if (error) {
                console.error(`Erro ao puxar dados da tabela ${entityName}:`, error);
                throw error;
            }
            
            return data.map(item => {
                if (entityName === 'products') {
                    return {
                        id: item.id,
                        name: item.title,
                        description: item.description,
                        category: item.type,
                        price: item.price_cents / 100,
                        cost: 0,
                        stock: item.stock_qty,
                        min_stock: 5,
                        sku: item.sku || '',
                        status: item.is_active ? 'active' : 'inactive',
                        image_url: item.product_media?.[0]?.url || '',
                        created_date: item.created_at
                    };
                }
                return item;
            });
        },

        create: async (item) => {
            if (entityName === 'products') {
                const randomSlug = Math.random().toString(36).substring(7);
                const dbItem = {
                    title: item.name,
                    slug: (item.name || '').toLowerCase().replace(/ /g, '-') + '-' + randomSlug,
                    description: item.description || '',
                    type: item.category || 'outros',
                    price_cents: Math.round((item.price || 0) * 100),
                    stock_qty: parseInt(item.stock) || 0,
                    is_active: item.status === 'active',
                    sku: item.sku || null,
                    gender: 'unissex',
                    material: item.material || 'outros',
                    frame_shape: item.model || 'outros',
                    color_primary: 'preto',
                    metadata: {
                        group: item.lens_group,
                        sub_tech: item.sub_technology,
                        features: item.features,
                        recommendation: item.recommendation
                    }
                };

                const { data, error } = await supabase.from('products').insert(dbItem).select().single();
                if (error) throw error;

                if (item.all_images && item.all_images.length > 0) {
                    const mediaItems = item.all_images.map(img => ({
                        product_id: data.id,
                        type: 'image',
                        url: img.url,
                        is_primary: img.is_primary
                    }));
                    await supabase.from('product_media').insert(mediaItems);
                } else if (item.image_url) {
                    await supabase.from('product_media').insert({ product_id: data.id, type: 'image', url: item.image_url, is_primary: true });
                }
                return { ...item, id: data.id };
            }

            // Inserção Dinâmica Padrão (Tabelas Legadas que criamos com SQL)
            let safeItem = { ...item };
            delete safeItem.id; // supabase auto-gera o UUID
            
            // Sanitizador universal: converte "" para null para evitar erros de sintaxe (como type date: "")
            Object.keys(safeItem).forEach(key => {
                if (safeItem[key] === "") safeItem[key] = null;
            });

            const { data, error } = await supabase.from(entityName).insert(safeItem).select().single();
            if (error) throw error;
            return data;
        },

        update: async (id, item) => {
            if (entityName === 'products') {
                const dbItem = {
                    title: item.name,
                    description: item.description,
                    type: item.category,
                    price_cents: Math.round((item.price || 0) * 100),
                    stock_qty: parseInt(item.stock) || 0,
                    is_active: item.status === 'active',
                    sku: item.sku || null,
                    frame_shape: item.model || 'outros',
                    material: item.material || 'outros',
                    metadata: {
                        group: item.lens_group,
                        sub_tech: item.sub_technology,
                        features: item.features,
                        recommendation: item.recommendation
                    }
                };
                const { error } = await supabase.from('products').update(dbItem).eq('id', id);
                if (error) throw error;

                // Sync Media
                if (item.all_images) {
                    // Limpar antigas
                    await supabase.from('product_media').delete().eq('product_id', id);
                    
                    if (item.all_images.length > 0) {
                        const mediaItems = item.all_images.map(img => ({
                            product_id: id,
                            type: 'image',
                            url: img.url,
                            is_primary: img.is_primary
                        }));
                        await supabase.from('product_media').insert(mediaItems);
                    }
                }
                
                return { ...item, id };
            }

            // Update Dinâmico Padrão
            let dbItem = { ...item };
            delete dbItem.id;
            delete dbItem.created_at;
            delete dbItem.created_date;
            
            // Sanitizador universal para update
            Object.keys(dbItem).forEach(key => {
                if (dbItem[key] === "") dbItem[key] = null;
            });
            
            const { error } = await supabase.from(entityName).update(dbItem).eq('id', id);
            if (error) throw error;
            return { ...item, id };
        },

        delete: async (id) => {
            const { error } = await supabase.from(entityName).delete().eq('id', id);
            if (error) throw error;
            return { success: true };
        },

        read: async (id) => {
            const { data, error } = await supabase.from(entityName).select('*').eq('id', id).single();
            if (error) throw error;
            return data;
        }
    };
};

const entities = {
    Client: createEntityClient('clients', true),
    Sale: createEntityClient('orders', true),
    Product: createEntityClient('products', true),
    Stock: createEntityClient('Stock', false), 
    User: createEntityClient('User', false),
    Prescriptions: createEntityClient('prescriptions', true),
    Lens: createEntityClient('lenses', true), 
    Frame: createEntityClient('Frame', false), 
    Production: createEntityClient('production', true),
    Receivable: createEntityClient('Receivable', false),
    Expense: createEntityClient('expenses', true)
};

export const base44 = {
    entities,
    auth: {
        me: async () => {
            const { data: { user }, error } = await supabase.auth.getUser();
            if (error || !user) throw new Error("Não autenticado");
            // Mapeando dados para não quebrar UI existente
            return {
                id: user.id,
                email: user.email,
                full_name: user.user_metadata?.full_name || user.email,
                role: 'admin' // Forced for all painel access right now since RLS protects
            };
        },
        login: async (email, password) => {
            const { data, error } = await supabase.auth.signInWithPassword({ email, password });
            if (error) throw error;
            return { id: data.user.id, email: data.user.email, full_name: data.user.user_metadata?.full_name };
        },
        register: async (email, password, fullName) => {
            const { data, error } = await supabase.auth.signUp({
                email, password,
                options: { data: { full_name: fullName } }
            });
            if (error) throw error;
            
            // Garantir injeção do VIP de permissões na tabela 'admins' usando o RLS novo
            if (data.user) {
                const { error: adminErr } = await supabase.from('admins').insert({
                    id: data.user.id,
                    email: data.user.email
                });
                if (adminErr) console.error("Falha ao registrar Admin DB:", adminErr);
            }
            
            return { id: data.user.id, email: data.user.email };
        },
        logout: async () => {
            await supabase.auth.signOut();
            window.location.reload();
        }
    },
    storage: {
        upload: async (file, bucket = 'product-media') => {
            const fileExt = file.name.split('.').pop();
            const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 7)}.${fileExt}`;
            const filePath = `products/${fileName}`;

            const { data, error } = await supabase.storage
                .from(bucket)
                .upload(filePath, file, {
                    upsert: true,
                    contentType: file.type
                });

            if (error) {
                console.error('Erro detalhado do Storage:', error);
                throw new Error(error.message || 'Erro no upload do Storage');
            }

            const { data: { publicUrl } } = supabase.storage
                .from(bucket)
                .getPublicUrl(filePath);

            return publicUrl;
        }
    }
};
