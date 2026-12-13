
const events = [
    {
        key: 1,
        month: "JAN",
        title: "Summer Music Festival",
        category: "LIVE MUSIC",
        image: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=700",
    },
    {
        key: 3,
        month: "FEB",
        title: "Tech Innovation Summit",
        category: "TECHNOLOGY",
        image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=700",
    },
    {
        key: 4,
        month: "MAR",
        title: "Street Food Carnival",
        category: "FOOD FESTIVAL",
        image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=700",
    },
    {
        key: 5,
        month: "APR",
        title: "Beachside Celebration",
        category: "CELEBRATION",
        image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700",
    },
    {
        key: 6,
        month: "MAY",
        title: "Adventure Outdoors",
        category: "ADVENTURE",
        image: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=700",
    },
    {
        key: 7,
        month: "JUN",
        title: "Vintage Car Show",
        category: "EXHIBITION",
        image: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=700",
    },
    {
        key:8,
        month: "JUL",
        title: "Summer Sports Meet",
        category: "SPORTS",
        image: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=700",
    },
    {
        key:9,
        month: "AUG",
        title: "Art and Culture Night",
        category: "ART & CULTURE",
        image: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=700",
    },
    {
        key:10,
        month: "SEP",
        title: "International Food Festival",
        category: "FOOD & CULTURE",
        image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=700",
    },
    {
        key:11,
        month: "OCT",
        title: "Night Lights Festival",
        category: "MUSIC & ENTERTAINMENT",
        image: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=700",
    },
    {
        key:12,
        month: "NOV",
        title: "Adventure Sports Meet",
        category: "SPORTS & ADVENTURE",
        image: "https://images.unsplash.com/photo-1530549387789-4c1017266635?fm=jpg&w=700",
    },
    {   
        key:13,
        month: "DEC",
        title: "Winter Wonderland",
        category: "WINTER CELEBRATION",
        image: "https://images.unsplash.com/photo-1512389142860-9c449e58a543?w=700",
    },
    {
        key:14,
        month: "JAN",
        title: "Global Film Festival",
        category: "FILM & CINEMA",
        image: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=700",
    },
    {
        key:15,
        month: "FEB",
        title: "Grand Fashion Week",
        category: "FASHION & STYLE",
        image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=700",
    },
    {
        key:16,
        month: "MAR",
        title: "Spring Garden Festival",
        category: "NATURE & LIFESTYLE",
        image: "https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=700",
    },
    {
        key:17,
        month: "APR",
        title: "Electric Music Carnival",
        category: "MUSIC & NIGHTLIFE",
        image: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=700",
    },  
       {
        key:18,
        month: "JAN",
        title: "Summer Music Festival",
        category: "LIVE MUSIC",
        image: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=700",
    },
    {
        key:19,
        month: "FEB",
        title: "Tech Innovation Summit",
        category: "TECHNOLOGY",
        image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=700",
    },
    {
     key:20,   
        month: "MAR",
        title: "Street Food Carnival",
        category: "FOOD FESTIVAL",
        image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=700",
    },
    {
        key:21,
        month: "APR",
        title: "Beachside Celebration",
        category: "CELEBRATION",
        image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700",
    },
    {
        key:22,
        month: "MAY",
        title: "Adventure Outdoors",
        category: "ADVENTURE",
        image: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=700",
    },
    {
        key:23,
        month: "JUN",
        title: "Vintage Car Show",
        category: "EXHIBITION",
        image: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=700",
    },
    {
        key:24,
        month: "JUL",
        title: "Summer Sports Meet",
        category: "SPORTS",
        image: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=700",
    },
    {
        key:25,
        month: "AUG",
        title: "Art and Culture Night",
        category: "ART & CULTURE",
        image: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=700",
    },
    {
        key:26,
        month: "SEP",
        title: "International Food Festival",
        category: "FOOD & CULTURE",
        image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=700",
    },
    {
        key:27,
        month: "OCT",
        title: "Night Lights Festival",
        category: "MUSIC & ENTERTAINMENT",
        image: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=700",
    },
    {
        key:28,
        month: "NOV",
        title: "Adventure Sports Meet",
        category: "SPORTS & ADVENTURE",
        image: "https://images.unsplash.com/photo-1530549387789-4c1017266635?fm=jpg&w=700",
    },
    {
        key:29,
        month: "DEC",
        title: "Winter Wonderland",
        category: "WINTER CELEBRATION",
        image: "https://images.unsplash.com/photo-1512389142860-9c449e58a543?w=700",
    },
    {
        key:30,
        month: "JAN",
        title: "Global Film Festival",
        category: "FILM & CINEMA",
        image: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=700",
    },
    {
        key:31,
        month: "FEB",
        title: "Grand Fashion Week",
        category: "FASHION & STYLE",
        image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=700",
    },
    {
        key:32,
        month: "MAR",
        title: "Spring Garden Festival",
        category: "NATURE & LIFESTYLE",
        image: "https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=700",
    },
    {   
        key:33,
        month: "APR",
        title: "Electric Music Carnival",
        category: "MUSIC & NIGHTLIFE",
        image: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=700",
    },
];



const EventGrid = () => {
    return (
        <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
            {events.map((event, index) => (
                <div
                    key={event.key}
                    className="event-card group relative aspect-[4/3] overflow-hidden rounded-xl border border-blue-900/50 bg-[#142440]"
                    style={{ animationDelay: `${index * 130}ms` }}
                >
                    <img
                        src={event.image}
                        alt={event.title}
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-[#061225] via-[#061225]/20 to-transparent" />

                    {/* <div
                        className={`absolute left-0 top-0 px-3 py-2 text-sm font-extrabold text-white `}
                    >
                        {event.month}
                    </div> */}

                    <div className="absolute bottom-0 p-3">
                        <p className="text-[9px] font-bold tracking-[2px] text-teal-300">
                            {event.category}
                        </p>

                        <h3 className="mt-1 text-sm font-bold leading-tight text-white sm:text-base">
                            {event.title}
                        </h3>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default EventGrid;
