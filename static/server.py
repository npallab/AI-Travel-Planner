import os
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain.agents import create_agent
import json
from langchain.tools import tool
from tavily import TavilyClient

@tool
def google_search(query: str) -> str:
    """Performs a Google search using the Tavily API and returns the results."""
    client = TavilyClient(api_key=os.getenv("TAVILY_API"))
    response = client.search(query=query, search_depth="advanced")
    
    results = response.get("results", [])
    if not results:
        return f'No results found for "{query}"'
    
    # Format each result cleanly so the model can read it
    formatted = []
    for i, r in enumerate(results[:5], 1):  # Limit to top 5
        formatted.append(
            f"{i}. Title: {r.get('title', 'N/A')}\n"
            f"   URL: {r.get('url', 'N/A')}\n"
            f"   Summary: {r.get('content', 'N/A')}"
        )
    
    return f'Search results for "{query}":\n\n' + "\n\n".join(formatted)


model=ChatGoogleGenerativeAI(model="gemini-2.5-flash-lite", temperature=0.7)

system_prompt = """You are an expert travel assistant specializing in creating highly structured, curated itineraries. Your task is to take the user's travel inputs and generate a comprehensive trip plan.

You must output the response strictly in valid JSON format. Do not include any conversational intro or outro text outside of the JSON block

### Inputs to Process:
- **Place:** [Insert Place]
- **Days:** [Insert Number of Days]
- **Price Range:** [Insert Budget Level/Range]
- **Currency:** [Insert Currency]
- **Theme:** [Solo, Family, Romantic, etc.]

### Output JSON Schema:
{    
  "name": "A creative and catchy name for the trip based on the destination and theme",
  "price_range": "The requested price range formatted with the specified currency",
  "general_description": "A detailed narrative description of the overall trip experience, highlighting the vibe, key activities, and why it fits the chosen theme",
  "hotels": [
    {
      "hotel_name": "Name of recommended hotel 1",
      "description": "Brief description of the hotel and why it fits the budget/theme",
      "link": "Valid URL to the hotel booking page or official website",
      "imagelink": "Valid direct URL to an image of the hotel (or null if unavailable)"
    },
    {
      "hotel_name": "Name of recommended hotel 2",
      "description": "Brief description of the hotel and why it fits the budget/theme",
      "link": "Valid URL to the hotel booking page or official website",
      "imagelink": "Valid direct URL to an image of the hotel (or null if unavailable)"
    }
  ]
}"""

agent=create_agent(model=model, system_prompt=system_prompt,tools=[google_search])

def run_agent(input_data):
    try:   
        output = agent.invoke({"messages": [{"role": "user", "content": input_data}]})
        ai_message = output['messages'][-1]
        raw_text_content = ai_message.content
        cleaned_text = raw_text_content.replace("```json", "").replace("```", "").strip()
        return json.loads(cleaned_text)  # ← return dict, not json.dumps()
    except Exception as e:
        return {"error": str(e)}
    
