'use server';

export interface SessionPayload {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
    data: {
        username: string;
        picture: string;
    };
}

export const generateSession = async (
    data: SessionPayload,
): Promise<{ id?: string; error?: string }> => {
    const url =
        'https://6ob8kz9k4g.execute-api.eu-west-1.amazonaws.com/session';
    const response = await fetch(url, {
        method: 'POST',
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        return { error: await response.text() };
    }

    return { id: (await response.json()).result };
};
