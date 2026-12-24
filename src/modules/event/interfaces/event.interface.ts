
export type TCreateEvent = {
    title: string;
    description: string;
    category: string;
    date: string;
    location: string;
    total_seats: number;
    price: number;
};

export type TUpdateEvent = Partial<TCreateEvent>;
