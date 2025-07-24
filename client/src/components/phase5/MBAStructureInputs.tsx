import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { AddButton } from '@/components/shared/AddButton';
import { 
  GraduationCap, 
  Target, 
  TrendingUp, 
  BarChart3, 
  Users, 
  DollarSign,
  Lightbulb,
  CheckCircle,
  Award,
  Briefcase,
  PieChart,
  LineChart,
  ArrowRight,
  Star
} from 'lucide-react';

interface MBAFramework {
  id: string;
  name: string;
  school: 'Harvard' | 'INSEAD' | 'Wharton' | 'Stanford' | 'Kellogg';
  category: 'Strategy' | 'Marketing' | 'Operations' | 'Finance' | 'Leadership';
  description: string;
  keyComponents: string[];
  applicationArea: string;
  businessImpact: string;
  implementationStatus: 'Active' | 'Planned' | 'Analyzing';
  results?: {
    efficiency: number;
    revenue: number;
    satisfaction: number;
  };
}

interface StrategicAnalysis {
  id: string;
  framework: string;
  analysisDate: string;
  businessArea: string;
  findings: string[];
  recommendations: string[];
  priority: 'High' | 'Medium' | 'Low';
  timeframe: string;
  estimatedImpact: string;
}

interface BusinessMetric {
  id: string;
  name: string;
  currentValue: number;
  targetValue: number;
  improvement: number;
  framework: string;
  unit: string;
}

export function MBAStructureInputs() {
  const [activeTab, setActiveTab] = useState('frameworks');
  const [selectedFramework, setSelectedFramework] = useState<MBAFramework | null>(null);

  const [mbaFrameworks] = useState<MBAFramework[]>([
    {
      id: '1',
      name: 'Porter Five Forces',
      school: 'Harvard',
      category: 'Strategy',
      description: 'Analyze competitive forces in the luxury wedding industry to identify strategic positioning',
      keyComponents: [
        'Competitive Rivalry Analysis',
        'Supplier Power Assessment',
        'Buyer Power Evaluation',
        'Threat of Substitutes',
        'Barriers to Entry'
      ],
      applicationArea: 'Market Position Strategy',
      businessImpact: 'Enhanced competitive advantage through strategic positioning',
      implementationStatus: 'Active',
      results: {
        efficiency: 92,
        revenue: 23,
        satisfaction: 89
      }
    },
    {
      id: '2',
      name: 'Value Chain Analysis',
      school: 'Harvard',
      category: 'Operations',
      description: 'Optimize wedding planning operations through systematic value chain decomposition',
      keyComponents: [
        'Primary Activities Mapping',
        'Support Activities Analysis',
        'Cost Driver Identification',
        'Value Creation Points',
        'Competitive Advantage Sources'
      ],
      applicationArea: 'Operational Excellence',
      businessImpact: 'Streamlined operations with 25% efficiency improvement',
      implementationStatus: 'Active',
      results: {
        efficiency: 87,
        revenue: 18,
        satisfaction: 91
      }
    },
    {
      id: '3',
      name: 'Blue Ocean Strategy',
      school: 'INSEAD',
      category: 'Strategy',
      description: 'Create uncontested market space in luxury destination wedding planning',
      keyComponents: [
        'Value Innovation Framework',
        'Four Actions Framework',
        'Strategy Canvas',
        'Pioneer-Migrator-Settler Map',
        'Buyer Experience Cycle'
      ],
      applicationArea: 'Market Creation & Innovation',
      businessImpact: 'New market segment creation with premium pricing power',
      implementationStatus: 'Active',
      results: {
        efficiency: 94,
        revenue: 35,
        satisfaction: 96
      }
    },
    {
      id: '4',
      name: 'BCG Growth-Share Matrix',
      school: 'Harvard',
      category: 'Strategy',
      description: 'Portfolio management for different wedding service offerings and market segments',
      keyComponents: [
        'Stars Identification',
        'Cash Cows Management',
        'Question Marks Analysis',
        'Dogs Elimination',
        'Resource Allocation Strategy'
      ],
      applicationArea: 'Service Portfolio Management',
      businessImpact: 'Optimized resource allocation across service lines',
      implementationStatus: 'Planned',
      results: {
        efficiency: 85,
        revenue: 28,
        satisfaction: 88
      }
    },
    {
      id: '5',
      name: 'McKinsey 7S Framework',
      school: 'Stanford',
      category: 'Leadership',
      description: 'Organizational alignment for scaling luxury wedding planning operations',
      keyComponents: [
        'Strategy Alignment',
        'Structure Optimization',
        'Systems Integration',
        'Shared Values',
        'Skills Development',
        'Style Leadership',
        'Staff Engagement'
      ],
      applicationArea: 'Organizational Development',
      businessImpact: 'Enhanced organizational effectiveness and scalability',
      implementationStatus: 'Analyzing'
    }
  ]);

  const [strategicAnalyses] = useState<StrategicAnalysis[]>([
    {
      id: '1',
      framework: 'Porter\'s Five Forces',
      analysisDate: '2025-07-24',
      businessArea: 'Luxury Wedding Market Position',
      findings: [
        'Low competitive rivalry in ultra-luxury segment (₹50L+ weddings)',
        'High supplier power from exclusive venues',
        'Moderate buyer power from affluent clientele',
        'Low threat of substitutes for premium experiences',
        'High barriers to entry due to reputation requirements'
      ],
      recommendations: [
        'Focus on ultra-luxury segment expansion',
        'Develop exclusive venue partnerships',
        'Build stronger brand reputation',
        'Create premium service differentiation'
      ],
      priority: 'High',
      timeframe: '3-6 months',
      estimatedImpact: '30% revenue increase in premium segment'
    },
    {
      id: '2',
      framework: 'Blue Ocean Strategy',
      analysisDate: '2025-07-23',
      businessArea: 'Destination Wedding Innovation',
      findings: [
        'Uncontested space in AI-powered wedding planning',
        'Gap in end-to-end luxury destination experiences',
        'Limited competition in tech-enabled planning',
        'High value opportunity in personalized experiences'
      ],
      recommendations: [
        'Launch AI-powered planning platform',
        'Develop signature destination packages',
        'Create technology differentiation',
        'Build exclusive partnership network'
      ],
      priority: 'High',
      timeframe: '6-12 months',
      estimatedImpact: '50% market share in AI-powered segment'
    }
  ]);

  const [businessMetrics] = useState<BusinessMetric[]>([
    {
      id: '1',
      name: 'Market Share',
      currentValue: 12,
      targetValue: 25,
      improvement: 108,
      framework: 'Porter Five Forces',
      unit: '%'
    },
    {
      id: '2',
      name: 'Client Satisfaction',
      currentValue: 89,
      targetValue: 95,
      improvement: 7,
      framework: 'Value Chain Analysis',
      unit: '%'
    },
    {
      id: '3',
      name: 'Revenue per Wedding',
      currentValue: 3500000,
      targetValue: 5000000,
      improvement: 43,
      framework: 'Blue Ocean Strategy',
      unit: '₹'
    },
    {
      id: '4',
      name: 'Operational Efficiency',
      currentValue: 76,
      targetValue: 90,
      improvement: 18,
      framework: 'McKinsey 7S',
      unit: '%'
    }
  ]);

  const getSchoolColor = (school: string) => {
    switch (school) {
      case 'Harvard': return 'bg-red-100 text-red-800';
      case 'INSEAD': return 'bg-blue-100 text-blue-800';
      case 'Wharton': return 'bg-purple-100 text-purple-800';
      case 'Stanford': return 'bg-green-100 text-green-800';
      case 'Kellogg': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Strategy': return 'bg-purple-100 text-purple-800';
      case 'Marketing': return 'bg-green-100 text-green-800';
      case 'Operations': return 'bg-blue-100 text-blue-800';
      case 'Finance': return 'bg-yellow-100 text-yellow-800';
      case 'Leadership': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return 'bg-green-100 text-green-800';
      case 'Planned': return 'bg-yellow-100 text-yellow-800';
      case 'Analyzing': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'bg-red-100 text-red-800';
      case 'Medium': return 'bg-yellow-100 text-yellow-800';
      case 'Low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">MBA Structure Inputs</h2>
          <p className="text-gray-600">Strategic frameworks from Harvard, INSEAD & top MBA programs for wedding business operations</p>
        </div>
        <div className="flex gap-2">
          <AddButton
            label="New Analysis"
            onClick={() => console.log('New analysis')}
            className="bg-purple-600 text-white"
            icon={<BarChart3 className="w-4 h-4" />}
          />
          <AddButton
            label="Generate Report"
            onClick={() => console.log('Generate report')}
            variant="outline"
            icon={<Award className="w-4 h-4" />}
          />
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="frameworks">MBA Frameworks</TabsTrigger>
          <TabsTrigger value="analysis">Strategic Analysis</TabsTrigger>
          <TabsTrigger value="metrics">Business Metrics</TabsTrigger>
          <TabsTrigger value="insights">Executive Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="frameworks" className="space-y-6">
          {/* Frameworks Overview */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {mbaFrameworks.map((framework) => (
              <Card 
                key={framework.id} 
                className={`cursor-pointer transition-all hover:shadow-lg ${
                  selectedFramework?.id === framework.id ? 'ring-2 ring-purple-500' : ''
                }`}
                onClick={() => setSelectedFramework(framework)}
              >
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <GraduationCap className="w-5 h-5" />
                      {framework.name}
                    </CardTitle>
                    <div className="flex items-center gap-2">
                      <Badge className={getSchoolColor(framework.school)}>
                        {framework.school}
                      </Badge>
                      <Badge className={getStatusColor(framework.implementationStatus)}>
                        {framework.implementationStatus}
                      </Badge>
                    </div>
                  </div>
                  <CardDescription>
                    <div className="space-y-2">
                      <Badge className={getCategoryColor(framework.category)}>
                        {framework.category}
                      </Badge>
                      <p className="text-sm">{framework.description}</p>
                    </div>
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Results */}
                  {framework.results && (
                    <div className="grid grid-cols-3 gap-3 text-sm">
                      <div className="text-center p-2 bg-blue-50 rounded">
                        <div className="font-medium">{framework.results.efficiency}%</div>
                        <div className="text-gray-600">Efficiency</div>
                      </div>
                      <div className="text-center p-2 bg-green-50 rounded">
                        <div className="font-medium">+{framework.results.revenue}%</div>
                        <div className="text-gray-600">Revenue</div>
                      </div>
                      <div className="text-center p-2 bg-purple-50 rounded">
                        <div className="font-medium">{framework.results.satisfaction}%</div>
                        <div className="text-gray-600">Satisfaction</div>
                      </div>
                    </div>
                  )}

                  {/* Key Components Preview */}
                  <div>
                    <h5 className="text-sm font-medium mb-2">Key Components</h5>
                    <div className="space-y-1">
                      {framework.keyComponents.slice(0, 3).map((component, index) => (
                        <div key={index} className="flex items-center gap-2 text-sm">
                          <CheckCircle className="w-3 h-3 text-green-600" />
                          {component}
                        </div>
                      ))}
                      {framework.keyComponents.length > 3 && (
                        <div className="text-xs text-gray-500">
                          +{framework.keyComponents.length - 3} more components
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Business Impact */}
                  <div className="p-3 bg-gray-50 rounded">
                    <h6 className="text-xs font-medium text-gray-600 mb-1">BUSINESS IMPACT</h6>
                    <p className="text-sm text-gray-800">{framework.businessImpact}</p>
                  </div>

                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" className="flex-1">
                      <BarChart3 className="w-3 h-3 mr-1" />
                      View Analysis
                    </Button>
                    <Button size="sm" variant="outline">
                      <Lightbulb className="w-3 h-3 mr-1" />
                      Apply Framework
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Selected Framework Details */}
          {selectedFramework && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="w-5 h-5" />
                  {selectedFramework.name} - Detailed Implementation
                </CardTitle>
                <CardDescription>
                  {selectedFramework.school} Business School methodology for {selectedFramework.applicationArea}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h5 className="font-medium mb-3">Framework Components</h5>
                    <div className="space-y-2">
                      {selectedFramework.keyComponents.map((component, index) => (
                        <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded">
                          <div className="w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center text-xs font-medium">
                            {index + 1}
                          </div>
                          <span className="text-sm">{component}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h5 className="font-medium mb-3">Implementation Status</h5>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                        <span>Application Area</span>
                        <Badge variant="outline">{selectedFramework.applicationArea}</Badge>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                        <span>Current Status</span>
                        <Badge className={getStatusColor(selectedFramework.implementationStatus)}>
                          {selectedFramework.implementationStatus}
                        </Badge>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                        <span>Category</span>
                        <Badge className={getCategoryColor(selectedFramework.category)}>
                          {selectedFramework.category}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </div>

                {selectedFramework.results && (
                  <div>
                    <h5 className="font-medium mb-3">Performance Results</h5>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="text-center p-4 bg-blue-50 rounded-lg">
                        <TrendingUp className="w-6 h-6 mx-auto mb-2 text-blue-600" />
                        <div className="text-2xl font-bold text-blue-900">{selectedFramework.results.efficiency}%</div>
                        <div className="text-sm text-blue-700">Operational Efficiency</div>
                      </div>
                      <div className="text-center p-4 bg-green-50 rounded-lg">
                        <DollarSign className="w-6 h-6 mx-auto mb-2 text-green-600" />
                        <div className="text-2xl font-bold text-green-900">+{selectedFramework.results.revenue}%</div>
                        <div className="text-sm text-green-700">Revenue Growth</div>
                      </div>
                      <div className="text-center p-4 bg-purple-50 rounded-lg">
                        <Users className="w-6 h-6 mx-auto mb-2 text-purple-600" />
                        <div className="text-2xl font-bold text-purple-900">{selectedFramework.results.satisfaction}%</div>
                        <div className="text-sm text-purple-700">Client Satisfaction</div>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="analysis" className="space-y-6">
          {strategicAnalyses.map((analysis) => (
            <Card key={analysis.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Target className="w-5 h-5" />
                    {analysis.framework} Analysis
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge className={getPriorityColor(analysis.priority)}>
                      {analysis.priority} Priority
                    </Badge>
                    <span className="text-sm text-gray-600">
                      {new Date(analysis.analysisDate).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <CardDescription>
                  <div className="flex items-center gap-4">
                    <span>{analysis.businessArea}</span>
                    <ArrowRight className="w-4 h-4" />
                    <span>{analysis.timeframe}</span>
                    <ArrowRight className="w-4 h-4" />
                    <span className="font-medium">{analysis.estimatedImpact}</span>
                  </div>
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h5 className="font-medium mb-3">Key Findings</h5>
                    <div className="space-y-2">
                      {analysis.findings.map((finding, index) => (
                        <div key={index} className="flex items-start gap-3 p-3 bg-blue-50 rounded">
                          <Lightbulb className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                          <span className="text-sm">{finding}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h5 className="font-medium mb-3">Strategic Recommendations</h5>
                    <div className="space-y-2">
                      {analysis.recommendations.map((recommendation, index) => (
                        <div key={index} className="flex items-start gap-3 p-3 bg-green-50 rounded">
                          <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                          <span className="text-sm">{recommendation}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="metrics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {businessMetrics.map((metric) => (
              <Card key={metric.id}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <PieChart className="w-5 h-5" />
                      {metric.name}
                    </span>
                    <Badge variant="outline">{metric.framework}</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Current</span>
                      <span className="font-medium">
                        {metric.unit === '₹' ? `₹${metric.currentValue.toLocaleString()}` : `${metric.currentValue}${metric.unit}`}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Target</span>
                      <span className="font-medium">
                        {metric.unit === '₹' ? `₹${metric.targetValue.toLocaleString()}` : `${metric.targetValue}${metric.unit}`}
                      </span>
                    </div>
                    <Progress value={(metric.currentValue / metric.targetValue) * 100} className="h-2" />
                  </div>

                  <div className="text-center p-3 bg-green-50 rounded">
                    <div className="text-lg font-bold text-green-900">+{metric.improvement}%</div>
                    <div className="text-sm text-green-700">Improvement Potential</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="insights" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardContent className="p-6 text-center">
                <Star className="w-8 h-8 mx-auto mb-2 text-yellow-600" />
                <div className="text-2xl font-bold">5</div>
                <div className="text-sm text-gray-600">Active Frameworks</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <TrendingUp className="w-8 h-8 mx-auto mb-2 text-green-600" />
                <div className="text-2xl font-bold">28%</div>
                <div className="text-sm text-gray-600">Avg Revenue Growth</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <Award className="w-8 h-8 mx-auto mb-2 text-purple-600" />
                <div className="text-2xl font-bold">92%</div>
                <div className="text-sm text-gray-600">Strategy Success Rate</div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Executive Summary</CardTitle>
              <CardDescription>
                Strategic insights from MBA framework implementation
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h5 className="font-medium mb-3">Top Performing Strategies</h5>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-3 bg-green-50 rounded">
                      <span className="text-sm">Blue Ocean Strategy</span>
                      <Badge className="bg-green-100 text-green-800">+35% Revenue</Badge>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-blue-50 rounded">
                      <span className="text-sm">Porter's Five Forces</span>
                      <Badge className="bg-blue-100 text-blue-800">92% Efficiency</Badge>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-purple-50 rounded">
                      <span className="text-sm">Value Chain Analysis</span>
                      <Badge className="bg-purple-100 text-purple-800">91% Satisfaction</Badge>
                    </div>
                  </div>
                </div>

                <div>
                  <h5 className="font-medium mb-3">Strategic Priorities</h5>
                  <div className="space-y-3">
                    <div className="p-3 border-l-4 border-red-500 bg-red-50">
                      <div className="font-medium text-red-900">Ultra-Luxury Market Expansion</div>
                      <div className="text-sm text-red-700">Focus on ₹50L+ wedding segment</div>
                    </div>
                    <div className="p-3 border-l-4 border-yellow-500 bg-yellow-50">
                      <div className="font-medium text-yellow-900">AI Platform Development</div>
                      <div className="text-sm text-yellow-700">Leverage technology differentiation</div>
                    </div>
                    <div className="p-3 border-l-4 border-green-500 bg-green-50">
                      <div className="font-medium text-green-900">Operational Excellence</div>
                      <div className="text-sm text-green-700">Scale efficiency across all services</div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}