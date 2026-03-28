import { NextRequest, NextResponse } from "next/server";
import { MercadoPagoConfig, Payment, Preference } from "mercadopago";

// TODO: O usuário deve configurar o MERCADOPAGO_ACCESS_TOKEN no .env.local
const client = new MercadoPagoConfig({ 
    accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN || "TEST-4001150495817294-032720-3b0b8c6c8c4c7c6c5c4c3c2c1c0c9c8-12345678" 
});

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { items, paymentMethod, customer } = body;

        // 1. Caso seja Cartão ou Pix (Usando Preferência para contornar restrições de homologação)
        const preference = new Preference(client);
        
        const siteUrlRaw = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
        const siteUrl = siteUrlRaw.endsWith('/') ? siteUrlRaw.slice(0, -1) : siteUrlRaw;

        console.log("DEBUG MP CHECKOUT - siteUrl:", siteUrl);

        const preferenceBody: any = {
            items: items.map((item: any) => ({
                id: item.id,
                title: item.name,
                quantity: item.quantity,
                unit_price: paymentMethod === 'pix' ? item.price * 0.95 : item.price, // Aplicar desconto Pix no item
                currency_id: "BRL"
            })),
            payer: {
                email: customer.email,
                name: customer.name,
            },
            back_urls: {
                success: `${siteUrl}/checkout/sucesso`,
                failure: `${siteUrl}/checkout/erro`,
                pending: `${siteUrl}/checkout/pendente`,
            }
            // auto_return: "approved", // Removido temporariamente para depurar erro de back_url.success
        };

        // Se for Pix, restringimos as opções de pagamento na tela do MP
        if (paymentMethod === 'pix') {
            preferenceBody.payment_methods = {
                included_payment_types: [{ id: 'ticket' }, { id: 'bank_transfer' }],
                excluded_payment_methods: [{ id: 'bolbradesco' }, { id: 'pec' }], // Garantir que mostre Pix
                installments: 1
            };
        }

        const response = await preference.create({ body: preferenceBody });

        return NextResponse.json({ id: response.id, init_point: response.init_point });

        return NextResponse.json({ error: "Método não suportado" }, { status: 400 });

    } catch (error: any) {
        console.error("Erro MP API:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
