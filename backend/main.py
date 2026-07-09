import matplotlib
matplotlib.use("Agg")

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

import requests
import pandas as pd
import seaborn as sns
import matplotlib.pyplot as plt
import io
import base64
from functools import lru_cache

app = FastAPI(title="World Year Dashboard API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "https://world-year-analysis-dashboard-app.netlify.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MIN_YEAR = 2000
MAX_YEAR = 2022


@app.get("/")
def home():
    return {"message": "World Year Dashboard API is running"}


def create_chart(df, x_col, y_col, title, xlabel):
    plt.figure(figsize=(10, 6))
    sns.barplot(x=x_col, y=y_col, data=df)
    plt.title(title)
    plt.xlabel(xlabel)
    plt.ylabel("Country")
    plt.tight_layout()

    buffer = io.BytesIO()
    plt.savefig(buffer, format="png")
    buffer.seek(0)

    chart_base64 = base64.b64encode(buffer.read()).decode("utf-8")
    plt.close()

    return chart_base64


@app.get("/api/year/{year}")
@lru_cache(maxsize=50)
def get_year_data(year: int):
    try:
        if year < MIN_YEAR or year > MAX_YEAR:
            return {
                "error": f"Please choose a year between {MIN_YEAR} and {MAX_YEAR}."
            }

        countries = [
            "CHN", "IND", "USA", "IDN", "PAK",
            "BRA", "NGA", "BGD", "RUS", "MEX",
            "JPN", "ETH", "PHL", "EGY", "VNM",
            "IRN", "AFG", "TUR", "DEU", "THA", "GBR"
        ]

        country_codes = ";".join(countries)

        indicators = {
            "population": "SP.POP.TOTL",
            "gdp": "NY.GDP.MKTP.CD",
            "life_expectancy": "SP.DYN.LE00.IN",
        }

        indicator_data = {}

        for key, code in indicators.items():
            url = (
                f"https://api.worldbank.org/v2/country/{country_codes}"
                f"/indicator/{code}?date={year}&format=json&per_page=100"
            )

            response = requests.get(url, timeout=15)

            if response.status_code != 200:
                return {"error": f"Could not fetch {key} data."}

            data = response.json()

            if not data or len(data) < 2 or data[1] is None:
                return {"error": f"No {key} data available for {year}."}

            records = {}

            for item in data[1]:
                if item["value"] is not None:
                    records[item["country"]["value"]] = item["value"]

            indicator_data[key] = records

        combined = []

        for country in indicator_data["population"]:
            combined.append({
                "country": country,
                "population": indicator_data["population"].get(country, 0),
                "gdp": indicator_data["gdp"].get(country, 0),
                "life_expectancy": indicator_data["life_expectancy"].get(country, 0),
            })

        df = pd.DataFrame(combined)

        if df.empty:
            return {"error": f"No valid data found for {year}."}

        df = df.sort_values(by="population", ascending=False).head(10)

        highest_population_row = df.sort_values(by="population", ascending=False).iloc[0]
        highest_gdp_row = df.sort_values(by="gdp", ascending=False).iloc[0]
        highest_life_row = df.sort_values(by="life_expectancy", ascending=False).iloc[0]

        total_population = int(df["population"].sum())
        average_population = int(df["population"].mean())
        average_life = round(float(df["life_expectancy"].mean()), 2)
        total_gdp = int(df["gdp"].sum())

        insights = [
            f"{highest_population_row['country']} had the highest population among the analyzed countries in {year}.",
            f"{highest_gdp_row['country']} had the highest GDP among the analyzed countries in {year}.",
            f"{highest_life_row['country']} had the highest life expectancy among the analyzed countries in {year}.",
            f"The average life expectancy among the analyzed countries was {average_life} years.",
        ]

        population_chart = create_chart(
            df,
            "population",
            "country",
            f"Top Countries by Population in {year}",
            "Population"
        )

        gdp_chart = create_chart(
            df.sort_values(by="gdp", ascending=False),
            "gdp",
            "country",
            f"Top Countries by GDP in {year}",
            "GDP (Current US$)"
        )

        life_chart = create_chart(
            df.sort_values(by="life_expectancy", ascending=False),
            "life_expectancy",
            "country",
            f"Top Countries by Life Expectancy in {year}",
            "Life Expectancy"
        )

        return {
            "year": year,
            "summary": {
                "countries_analyzed": len(df),
                "total_population": total_population,
                "average_population": average_population,
                "total_gdp": total_gdp,
                "average_life_expectancy": average_life,
                "highest_population_country": highest_population_row["country"],
                "highest_gdp_country": highest_gdp_row["country"],
                "highest_life_expectancy_country": highest_life_row["country"],
            },
            "insights": insights,
            "data": df.to_dict(orient="records"),
            "charts": {
                "population": population_chart,
                "gdp": gdp_chart,
                "life_expectancy": life_chart,
            }
        }

    except requests.exceptions.Timeout:
        return {"error": "The World Bank API is slow. Please try again."}

    except Exception as e:
        return {"error": str(e)}

        # # venv\Scripts\activate
        # uvicorn main:app --reload
        #npm start
