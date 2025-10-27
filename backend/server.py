from fastapi import FastAPI, APIRouter, HTTPException, Query
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone
import pandas as pd
import numpy as np
from sklearn.linear_model import LinearRegression
from prophet import Prophet
import json
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Models
class Scheme(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    category: str
    year: int
    expenditure: float  # in Lakhs
    beneficiaries: Optional[int] = None
    district: Optional[str] = None
    efficiency: Optional[float] = None
    status: str = "Active"
    description: Optional[str] = None
    head_of_account: Optional[str] = None
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class DistrictData(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    district: str
    gddp: Optional[float] = None
    nddp: Optional[float] = None
    per_capita_income: Optional[float] = None
    beneficiaries: Optional[int] = None
    expenditure: Optional[float] = None

class EconomicImpactRequest(BaseModel):
    scheme_ids: Optional[List[str]] = None
    year: Optional[int] = None
    category: Optional[str] = None

class PredictionRequest(BaseModel):
    scheme_id: Optional[str] = None
    periods: int = 12
    metric: str = "beneficiaries"  # or "expenditure"

class SimulationRequest(BaseModel):
    scheme_id: str
    budget_change_percent: float  # e.g., +10 or -15

# Helper Functions
async def calculate_efficiency(expenditure: float, beneficiaries: Optional[int]) -> Optional[float]:
    if beneficiaries and expenditure > 0:
        return round(beneficiaries / expenditure, 2)
    return None

async def get_ai_insights(data: str, question: str) -> str:
    """Get AI insights using Claude Sonnet 4"""
    try:
        api_key = os.environ.get('CLAUDE_API_KEY') or os.environ.get('EMERGENT_LLM_KEY')
        chat = LlmChat(
            api_key=api_key,
            session_id=f"govanalytics-{uuid.uuid4()}",
            system_message="You are an expert government policy analyst specializing in welfare schemes, fiscal policy, and socio-economic impact assessment. Provide concise, data-driven insights."
        ).with_model("anthropic", "claude-3-7-sonnet-20250219")
        
        user_message = UserMessage(
            text=f"Analyze this government scheme data and answer: {question}\n\nData: {data}"
        )
        
        response = await chat.send_message(user_message)
        return response
    except Exception as e:
        logging.error(f"AI insights error: {e}")
        return f"AI analysis unavailable: {str(e)}"

# Data Loading
@api_router.post("/load-data")
async def load_data():
    """Load all CSV/Excel files into MongoDB"""
    try:
        # Clear existing data
        await db.schemes.delete_many({})
        await db.districts.delete_many({})
        
        schemes_loaded = 0
        
        # Load Budget Allocation data
        budget_df = pd.read_csv('/tmp/budget_allocation.csv', encoding='latin1')
        for _, row in budget_df.iterrows():
            if pd.notna(row['Name of Scheme']) and row['Name of Scheme'] != 'Revenue Total':
                for year_col in ['2016_17  Rupees_in_Lakhs', '2017_18', '2018_19', '2019_20', '2020_21']:
                    year = int(year_col.split('_')[0]) if '_' in year_col else int(year_col)
                    expenditure = float(row[year_col]) if pd.notna(row[year_col]) else 0
                    
                    if expenditure > 0:
                        scheme = Scheme(
                            name=str(row['Name of Scheme']),
                            category="Agriculture",
                            year=year,
                            expenditure=expenditure,
                            head_of_account=str(row.get('Head_of_Account', '')),
                            description="Karnataka State Budget Allocation",
                            status="Active" if year >= 2020 else "Completed"
                        )
                        doc = scheme.model_dump()
                        doc['timestamp'] = doc['timestamp'].isoformat()
                        await db.schemes.insert_one(doc)
                        schemes_loaded += 1
        
        # Load NSP Scholarship data
        nsp_df = pd.read_csv('/tmp/nsp_schemes.csv', encoding='latin1')
        for _, row in nsp_df.iterrows():
            if pd.notna(row['District Name']) and row['District Name'] not in ['District Name', 'Total']:
                district = str(row['District Name'])
                total_beneficiaries = int(row.get('Grand Total', 0)) if pd.notna(row.get('Grand Total')) else 0
                
                # Estimate expenditure (assuming avg scholarship of Rs 30,000 per beneficiary)
                estimated_expenditure = (total_beneficiaries * 30000) / 100000  # in Lakhs
                
                if total_beneficiaries > 0:
                    scheme = Scheme(
                        name=f"National Scholarship Portal - {district}",
                        category="Education",
                        year=2020,
                        expenditure=estimated_expenditure,
                        beneficiaries=total_beneficiaries,
                        district=district,
                        efficiency=await calculate_efficiency(estimated_expenditure, total_beneficiaries),
                        description="Pre-Matric, Post-Matric, and Merit-Cum-Means Scholarships"
                    )
                    doc = scheme.model_dump()
                    doc['timestamp'] = doc['timestamp'].isoformat()
                    await db.schemes.insert_one(doc)
                    schemes_loaded += 1
        
        # Load PMMSY Fisheries data
        pmmsy_df = pd.read_csv('/tmp/pmmsy.csv', encoding='latin1')
        grouped = pmmsy_df.groupby('District').agg({
            'Count of Name ': 'sum',
            'Sum of Eligible Subsidy': 'sum',
            'Sum of Total Project cost': 'sum'
        }).reset_index()
        
        for _, row in grouped.iterrows():
            if pd.notna(row['District']) and row['District'] not in ['District', 'Total', 'Grand Total']:
                district = str(row['District'])
                beneficiaries = int(row['Count of Name ']) if pd.notna(row['Count of Name ']) else 0
                expenditure = float(row['Sum of Eligible Subsidy']) if pd.notna(row['Sum of Eligible Subsidy']) else 0
                
                if expenditure > 0:
                    scheme = Scheme(
                        name=f"Pradhan Mantri Matsya Sampada Yojana - {district}",
                        category="Fisheries",
                        year=2021,
                        expenditure=expenditure,
                        beneficiaries=beneficiaries,
                        district=district,
                        efficiency=await calculate_efficiency(expenditure, beneficiaries),
                        description="Fisheries development schemes including pond construction, RAS, and equipment"
                    )
                    doc = scheme.model_dump()
                    doc['timestamp'] = doc['timestamp'].isoformat()
                    await db.schemes.insert_one(doc)
                    schemes_loaded += 1
        
        # Load District Income data
        district_income_df = pd.read_csv('/tmp/district_income.csv', encoding='latin1')
        for _, row in district_income_df.iterrows():
            if pd.notna(row.get('Taluks_Districts')):
                district_data = DistrictData(
                    district=str(row['Taluks_Districts']),
                    gddp=float(row.get('  2018_19 At Current Prices 2018_19_Gross District Domestic Product GDDP_Rs. in Lakhs', 0)) if pd.notna(row.get('  2018_19 At Current Prices 2018_19_Gross District Domestic Product GDDP_Rs. in Lakhs')) else None,
                    nddp=float(row.get('  2018_19 At Current Prices 2018_19_Gross Net District Domestic Product _NDDP_Rs in Lakhs', 0)) if pd.notna(row.get('  2018_19 At Current Prices 2018_19_Gross Net District Domestic Product _NDDP_Rs in Lakhs')) else None,
                    per_capita_income=float(row.get('Per capita Income In Rs_2018_19_At Current Prices 2018_19', 0)) if pd.notna(row.get('Per capita Income In Rs_2018_19_At Current Prices 2018_19')) else None
                )
                doc = district_data.model_dump()
                await db.districts.insert_one(doc)
        
        return {"message": f"Successfully loaded {schemes_loaded} schemes and district data", "schemes_count": schemes_loaded}
    
    except Exception as e:
        logging.error(f"Data loading error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# Scheme APIs
@api_router.get("/schemes")
async def get_schemes(
    category: Optional[str] = None,
    year: Optional[int] = None,
    district: Optional[str] = None,
    status: Optional[str] = None,
    search: Optional[str] = None,
    limit: int = Query(default=100, le=1000)
):
    """Get all schemes with optional filters"""
    try:
        query = {}
        if category:
            query['category'] = category
        if year:
            query['year'] = year
        if district:
            query['district'] = district
        if status:
            query['status'] = status
        if search:
            query['name'] = {'$regex': search, '$options': 'i'}
        
        schemes = await db.schemes.find(query, {"_id": 0}).to_list(limit)
        return {"schemes": schemes, "count": len(schemes)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/schemes/stats")
async def get_scheme_stats():
    """Get aggregate statistics"""
    try:
        pipeline = [
            {
                "$group": {
                    "_id": None,
                    "total_schemes": {"$sum": 1},
                    "total_expenditure": {"$sum": "$expenditure"},
                    "total_beneficiaries": {"$sum": {"$ifNull": ["$beneficiaries", 0]}},
                    "avg_efficiency": {"$avg": {"$ifNull": ["$efficiency", 0]}}
                }
            }
        ]
        
        result = await db.schemes.aggregate(pipeline).to_list(1)
        stats = result[0] if result else {}
        
        # Category breakdown
        category_pipeline = [
            {
                "$group": {
                    "_id": "$category",
                    "count": {"$sum": 1},
                    "expenditure": {"$sum": "$expenditure"}
                }
            }
        ]
        categories = await db.schemes.aggregate(category_pipeline).to_list(100)
        
        return {
            "total_schemes": stats.get('total_schemes', 0),
            "total_expenditure": round(stats.get('total_expenditure', 0), 2),
            "total_beneficiaries": int(stats.get('total_beneficiaries', 0)),
            "avg_efficiency": round(stats.get('avg_efficiency', 0), 2),
            "categories": categories
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/analysis/economic")
async def economic_impact_analysis(request: EconomicImpactRequest):
    """Economic Impact Evaluation (EIE)"""
    try:
        query = {}
        if request.scheme_ids:
            query['id'] = {'$in': request.scheme_ids}
        if request.year:
            query['year'] = request.year
        if request.category:
            query['category'] = request.category
        
        schemes = await db.schemes.find(query, {"_id": 0}).to_list(1000)
        
        if not schemes:
            return {"error": "No schemes found"}
        
        total_expenditure = sum(s.get('expenditure', 0) or 0 for s in schemes)
        total_beneficiaries = sum(s.get('beneficiaries', 0) or 0 for s in schemes if s.get('beneficiaries'))
        
        # Get state revenue (from district data)
        districts = await db.districts.find({}, {"_id": 0}).to_list(1000)
        state_gddp = sum(d.get('gddp', 0) or 0 for d in districts if d.get('gddp'))
        
        # Calculate metrics
        fiscal_burden_ratio = (total_expenditure / state_gddp * 100) if state_gddp > 0 else 0
        opportunity_cost = total_expenditure * 0.15  # 15% alternative investment return
        
        # Get AI insights
        data_summary = f"Total schemes: {len(schemes)}, Expenditure: {total_expenditure} Lakhs, Beneficiaries: {total_beneficiaries}"
        ai_insights = await get_ai_insights(data_summary, "What is the economic impact and fiscal sustainability of these schemes?")
        
        return {
            "fiscal_burden_ratio": round(fiscal_burden_ratio, 2),
            "opportunity_cost": round(opportunity_cost, 2),
            "total_expenditure": round(total_expenditure, 2),
            "total_beneficiaries": total_beneficiaries,
            "schemes_analyzed": len(schemes),
            "ai_insights": ai_insights
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/analysis/predict")
async def predictive_analysis(request: PredictionRequest):
    """Time-series forecasting using Prophet"""
    try:
        query = {}
        if request.scheme_id:
            # Get similar schemes (same category) for better prediction
            scheme = await db.schemes.find_one({"id": request.scheme_id}, {"_id": 0})
            if scheme:
                query['category'] = scheme['category']
        
        schemes = await db.schemes.find(query, {"_id": 0}).to_list(1000)
        
        if len(schemes) < 2:
            return {"error": "Insufficient data for prediction"}
        
        # Prepare data
        df = pd.DataFrame(schemes)
        df['year_date'] = pd.to_datetime(df['year'].astype(str) + '-01-01')
        
        # Aggregate by year
        if request.metric == "beneficiaries":
            df_agg = df[df['beneficiaries'].notna()].groupby('year_date')['beneficiaries'].sum().reset_index()
            df_agg.columns = ['ds', 'y']
        else:
            df_agg = df.groupby('year_date')['expenditure'].sum().reset_index()
            df_agg.columns = ['ds', 'y']
        
        if len(df_agg) < 2:
            return {"error": "Insufficient time-series data"}
        
        # Prophet forecast
        model = Prophet(yearly_seasonality=True)
        model.fit(df_agg)
        
        future = model.make_future_dataframe(periods=request.periods, freq='YE')
        forecast = model.predict(future)
        
        # Format results
        predictions = []
        for _, row in forecast.tail(request.periods).iterrows():
            predictions.append({
                "date": row['ds'].strftime('%Y-%m-%d'),
                "predicted_value": round(max(0, row['yhat']), 2),
                "lower_bound": round(max(0, row['yhat_lower']), 2),
                "upper_bound": round(max(0, row['yhat_upper']), 2)
            })
        
        return {
            "metric": request.metric,
            "predictions": predictions,
            "historical_data": df_agg.to_dict('records')
        }
    except Exception as e:
        logging.error(f"Prediction error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/analysis/simulate")
async def simulate_budget(request: SimulationRequest):
    """Simulate budget allocation changes"""
    try:
        scheme = await db.schemes.find_one({"id": request.scheme_id}, {"_id": 0})
        if not scheme:
            raise HTTPException(status_code=404, detail="Scheme not found")
        
        current_expenditure = scheme.get('expenditure', 0)
        current_beneficiaries = scheme.get('beneficiaries', 0)
        
        # Calculate new values
        multiplier = 1 + (request.budget_change_percent / 100)
        new_expenditure = current_expenditure * multiplier
        
        # Estimate new beneficiaries (assuming linear relationship)
        new_beneficiaries = int(current_beneficiaries * multiplier) if current_beneficiaries else 0
        
        return {
            "scheme_name": scheme.get('name'),
            "current_expenditure": round(current_expenditure, 2),
            "new_expenditure": round(new_expenditure, 2),
            "current_beneficiaries": current_beneficiaries,
            "estimated_new_beneficiaries": new_beneficiaries,
            "budget_change_percent": request.budget_change_percent
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/analysis/negative")
async def negative_impact_analysis(request: EconomicImpactRequest):
    """Negative Impact Analysis (NIA)"""
    try:
        query = {}
        if request.category:
            query['category'] = request.category
        if request.year:
            query['year'] = request.year
        
        schemes = await db.schemes.find(query, {"_id": 0}).to_list(1000)
        districts = await db.districts.find({}, {"_id": 0}).to_list(1000)
        
        # Dependency Effect: Long-term welfare schemes
        long_term_schemes = [s for s in schemes if s.get('year', 0) < 2019]
        dependency_score = len(long_term_schemes) / len(schemes) * 100 if schemes else 0
        
        # Regional Disparity
        district_expenditure = {}
        for scheme in schemes:
            district = scheme.get('district', 'Unknown')
            if district != 'Unknown':
                expenditure = scheme.get('expenditure', 0) or 0
                district_expenditure[district] = district_expenditure.get(district, 0) + expenditure
        
        if district_expenditure:
            expenditures = list(district_expenditure.values())
            disparity_coefficient = (max(expenditures) - min(expenditures)) / max(expenditures) * 100
        else:
            disparity_coefficient = 0
        
        # Fund Depletion Indicator
        total_expenditure = sum(s.get('expenditure', 0) or 0 for s in schemes)
        state_gddp = sum(d.get('gddp', 0) or 0 for d in districts if d.get('gddp'))
        fund_depletion_risk = "High" if (total_expenditure / state_gddp * 100 > 10) else "Medium" if (total_expenditure / state_gddp * 100 > 5) else "Low"
        
        # AI insights
        data_summary = f"Dependency: {dependency_score}%, Disparity: {disparity_coefficient}%, Risk: {fund_depletion_risk}"
        ai_insights = await get_ai_insights(data_summary, "What are the potential negative impacts and sustainability concerns of these welfare schemes?")
        
        return {
            "dependency_effect": round(dependency_score, 2),
            "regional_disparity_coefficient": round(disparity_coefficient, 2),
            "fund_depletion_risk": fund_depletion_risk,
            "district_expenditure": district_expenditure,
            "ai_insights": ai_insights
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/districts")
async def get_districts():
    """Get district-wise aggregated data"""
    try:
        # Get scheme data by district
        pipeline = [
            {"$match": {"district": {"$ne": None}}},
            {
                "$group": {
                    "_id": "$district",
                    "total_expenditure": {"$sum": "$expenditure"},
                    "total_beneficiaries": {"$sum": {"$ifNull": ["$beneficiaries", 0]}},
                    "scheme_count": {"$sum": 1}
                }
            }
        ]
        
        district_schemes = await db.schemes.aggregate(pipeline).to_list(100)
        
        # Get district income data
        district_income = await db.districts.find({}, {"_id": 0}).to_list(1000)
        
        # Merge data
        district_map = {d['_id']: d for d in district_schemes}
        
        result = []
        for district in district_income:
            district_name = district.get('district')
            scheme_data = district_map.get(district_name, {})
            
            result.append({
                "district": district_name,
                "gddp": district.get('gddp', 0),
                "per_capita_income": district.get('per_capita_income', 0),
                "total_expenditure": scheme_data.get('total_expenditure', 0),
                "total_beneficiaries": scheme_data.get('total_beneficiaries', 0),
                "scheme_count": scheme_data.get('scheme_count', 0)
            })
        
        return {"districts": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/")
async def root():
    return {"message": "GovAnalytics API - Government Scheme Analysis Platform"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()