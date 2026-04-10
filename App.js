import React from "react";
import "./App.css";

function App() {
  const topDishes = [
    { rank: 1, name: "Aloo Parantha", votes: 52 },
    { rank: 2, name: "Chicken Curry", votes: 35 },
    { rank: 3, name: "Paneer Butter Masala", votes: 31 }
  ];

  return (
    <div className="top-dishes-card">
      <h2>Top 3 Dishes</h2>
      <p className="top-dishes-subtext">
        Best rated dishes based on student voting.
      </p>

      <div className="top-dishes-list">
        {topDishes.map((dish) => (
          <div className="dish-row" key={dish.rank}>
            <div className="dish-left">
              <div className={`rank-badge rank-${dish.rank}`}>
                {dish.rank}
              </div>
              <span className="dish-name">{dish.name}</span>
            </div>
            <span className="dish-votes">▲ {dish.votes}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;