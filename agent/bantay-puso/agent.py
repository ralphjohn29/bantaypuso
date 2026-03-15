"""
Bantay Puso ADK Agent
Main agent definition using Google Agent Development Kit (ADK)
"""

from google.adk.agents import Agent
from google.adk.tools import FunctionTool

from config.settings import (
    AGENT_NAME,
    AGENT_DESCRIPTION,
    GEMINI_MODEL,
    SYSTEM_INSTRUCTION,
)
from tools.health_tools import (
    save_bp_reading,
    log_medication,
    log_meal,
    trigger_breathing,
    notify_caregiver,
)


def create_bantay_puso_agent() -> Agent:
    """Create and configure the Bantay Puso health companion agent."""

    # Define ADK tools - name is inferred from function name
    tools = [
        FunctionTool(save_bp_reading),
        FunctionTool(log_medication),
        FunctionTool(log_meal),
        FunctionTool(trigger_breathing),
        FunctionTool(notify_caregiver),
    ]

    # Create the agent with Gemini Live model
    agent = Agent(
        name=AGENT_NAME,
        model=GEMINI_MODEL,
        description=AGENT_DESCRIPTION,
        instruction=SYSTEM_INSTRUCTION,
        tools=tools,
    )

    return agent


# Create the agent instance for ADK deployment
root_agent = create_bantay_puso_agent()


if __name__ == "__main__":
    print(f"Created {AGENT_NAME} agent with model {GEMINI_MODEL}")
    print(f"Tools: {[t.name for t in root_agent.tools]}")
